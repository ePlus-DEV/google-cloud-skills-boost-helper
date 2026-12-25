import {
  findCrawlerGameCode,
  type ArcadeAccessCodeMatch,
  type CrawlerGame,
} from "../utils/arcadeAccessCode";

export const ARCADE_CRAWLER_URL =
  "https://raw.githubusercontent.com/hoangsvit/arcade-crawler/refs/heads/main/data/arcade_monthly_games.json";
export const ARCADE_CRAWLER_SOURCE =
  "https://github.com/hoangsvit/arcade-crawler/blob/main/data/arcade_monthly_games.json";

const CACHE_KEY = "arcadeAccessCodesCrawlerV1";
const CACHE_TTL_MS = 30 * 60 * 1000;
const FALLBACK_TTL_MS = 12 * 60 * 60 * 1000;
const FORCE_REFRESH_THROTTLE_MS = 60 * 1000;
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_PAYLOAD_SIZE = 200_000;

type CachedGames = { fetchedAt: number; games: CrawlerGame[] };
export type ArcadeCodeSuggestion = ArcadeAccessCodeMatch & {
  cached: boolean;
  sourceUrl: string;
};

/**
 * Options controlling whether a lookup may bypass the fresh-cache window.
 */
export type ArcadeAccessCodeLookupOptions = {
  /** Refetch the public snapshot even when the cache is still fresh. */
  forceRefresh?: boolean;
};

let inFlight: Promise<CachedGames> | null = null;
let lastForcedFetchAt: number | null = null;

/**
 * Validate a saved public snapshot and its offline freshness window.
 *
 * @param raw - Untrusted storage payload.
 * @param now - Current epoch time in milliseconds.
 * @returns A usable snapshot, or null when absent, malformed or stale.
 */
function parseCache(raw: unknown, now: number): CachedGames | null {
  if (!raw || typeof raw !== "object") return null;
  const { fetchedAt, games } = raw as Partial<CachedGames>;
  if (
    typeof fetchedAt !== "number" ||
    !Number.isFinite(fetchedAt) ||
    fetchedAt > now ||
    now - fetchedAt > FALLBACK_TTL_MS ||
    !Array.isArray(games) ||
    games.length > 500
  )
    return null;
  return { fetchedAt, games };
}

/**
 * Read the previously cached crawler snapshot without throwing on storage errors.
 *
 * @param now - Timestamp for the maximum cache-age check.
 * @returns A validated snapshot, or null if unavailable.
 */
async function readCache(now: number): Promise<CachedGames | null> {
  try {
    const stored = await browser.storage.local.get(CACHE_KEY);
    return parseCache(stored[CACHE_KEY], now);
  } catch {
    return null;
  }
}

/**
 * Decode a crawler response while enforcing the maximum byte budget.
 *
 * @param response - Successful crawler HTTP response.
 * @returns UTF-8 JSON text that fits within the configured limit.
 * @throws If streamed data is oversized or cannot be decoded.
 */
async function readBoundedCrawlerBody(response: Response): Promise<string> {
  if (!response.body) {
    const text = await response.text();
    if (new TextEncoder().encode(text).byteLength > MAX_PAYLOAD_SIZE) {
      throw new Error("Arcade crawler response too large");
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteCount = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      byteCount += value.byteLength;
      if (byteCount > MAX_PAYLOAD_SIZE) {
        throw new Error("Arcade crawler response too large");
      }
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(byteCount);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/**
 * Fetch and cache a fresh public game snapshot without sending credentials.
 *
 * @param now - Fetch timestamp stored alongside the snapshot.
 * @returns Fetched snapshot, even when saving to storage fails.
 * @throws If the network, payload bounds or response format is invalid.
 */
async function refreshCrawler(now: number): Promise<CachedGames> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(ARCADE_CRAWLER_URL, {
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Arcade crawler unavailable");
    const size = Number(response.headers.get("content-length"));
    if (Number.isFinite(size) && size > MAX_PAYLOAD_SIZE) {
      throw new Error("Arcade crawler response too large");
    }
    const text = await readBoundedCrawlerBody(response);
    const json: unknown = JSON.parse(text);
    if (!Array.isArray(json) || json.length > 500)
      throw new Error("Invalid Arcade crawler snapshot");
    const games: CrawlerGame[] = json
      .filter(
        (item): item is Record<string, unknown> =>
          item != null && typeof item === "object" && !Array.isArray(item),
      )
      .map((item) => ({
        title: item.title,
        joinUrl: item.joinUrl,
        accessCode: item.accessCode,
        deadline: item.deadline,
        status: item.status,
        reconstructed: item.reconstructed,
      }));
    const snapshot = { fetchedAt: now, games };
    try {
      await browser.storage.local.set({ [CACHE_KEY]: snapshot });
    } catch {
      // Storage may be unavailable; return this fetched snapshot anyway.
    }
    return snapshot;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Convert one exact crawler match to a source-aware UI suggestion.
 *
 * @param snapshot - Validated crawler snapshot.
 * @param gameId - Requested Google Skills game ID.
 * @param now - Millisecond timestamp for deadline checks.
 * @param cached - Whether an offline fallback snapshot was used.
 * @returns Valid suggestion metadata, or null when there is no match.
 */
function suggestion(
  snapshot: CachedGames,
  gameId: string,
  now: number,
  cached: boolean,
): ArcadeCodeSuggestion | null {
  const match = findCrawlerGameCode(snapshot.games, gameId, now);
  return match ? { ...match, cached, sourceUrl: ARCADE_CRAWLER_SOURCE } : null;
}

/**
 * Start or join the single in-flight crawler refresh shared by all lookups.
 *
 * @param now - Fetch timestamp stored alongside a newly fetched snapshot.
 * @returns The shared refresh promise.
 */
function refreshCrawlerSnapshot(now: number): Promise<CachedGames> {
  if (!inFlight) {
    inFlight = refreshCrawler(now).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

/**
 * Resolve an Arcade Access Code using fresh data or bounded offline fallback.
 * Concurrent network requests share one in-flight refresh. A forced refresh
 * bypasses the fresh-cache window (for example when the Join dialog opens on a
 * page loaded before the code was published) but forced network fetches are
 * throttled so repeated clicks cannot hammer the public crawler host.
 *
 * @param gameId - Exact numeric game ID from the Google Skills page.
 * @param options - Lookup options; `forceRefresh` refetches despite fresh cache.
 * @returns A matching active code or null when none can be trusted.
 */
export async function lookupArcadeAccessCode(
  gameId: string,
  options: ArcadeAccessCodeLookupOptions = {},
): Promise<ArcadeCodeSuggestion | null> {
  if (!/^[0-9]{1,12}$/.test(gameId)) return null;
  const forceRefresh = options.forceRefresh === true;
  const now = Date.now();
  const cache = await readCache(now);

  if (cache && !forceRefresh && now - cache.fetchedAt < CACHE_TTL_MS) {
    return suggestion(cache, gameId, now, false);
  }

  if (
    forceRefresh &&
    !inFlight &&
    lastForcedFetchAt !== null &&
    now - lastForcedFetchAt < FORCE_REFRESH_THROTTLE_MS
  ) {
    // Inside the forced-fetch throttle window: serve the bounded cache (or
    // nothing) instead of issuing another network request.
    return cache ? suggestion(cache, gameId, now, true) : null;
  }

  if (forceRefresh && !inFlight) {
    lastForcedFetchAt = now;
  }

  try {
    return suggestion(
      await refreshCrawlerSnapshot(now),
      gameId,
      Date.now(),
      false,
    );
  } catch {
    // A previously fetched public snapshot is safe to use only while the
    // exact game remains active and its deadline has not passed.
    return cache ? suggestion(cache, gameId, Date.now(), true) : null;
  }
}
