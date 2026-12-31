// Display logic mirrors gcsb-web 4d60eb4. Never select a score season here.
/** Additive types shared by score responses and the public Hub registry. */
export type ArcadeSeasonMetadata = {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  endsAtTimestamp: string;
  timezone: string;
  status: "scheduled" | "active" | "ended" | "paused";
  earningOpen: boolean;
  queryEnabled: boolean;
  visible: boolean;
  rulesetStatus: string;
  tiers: Array<{ points: number; league: string }>;
};

/** Extract only a confirmed active or historical deadline; null means no timer. */
export function hubSeasonDeadline(registry: unknown): string | null {
  if (!registry || typeof registry !== "object") return null;
  const value = registry as {
    activeSeasonId?: unknown;
    defaultSeasonId?: unknown;
    seasons?: unknown;
  };
  if (!Array.isArray(value.seasons)) return null;

  const selectedId = value.activeSeasonId ?? value.defaultSeasonId;
  if (typeof selectedId !== "string") return null;
  const season = value.seasons.find((entry): entry is ArcadeSeasonMetadata =>
    Boolean(entry && typeof entry === "object" && entry.id === selectedId),
  );
  if (!season || (season.status !== "active" && season.status !== "ended"))
    return null;
  const deadline = season.endsAtTimestamp;
  if (typeof deadline !== "string" || !/(?:Z|[+-]\d{2}:\d{2})$/.test(deadline))
    return null;
  return Number.isFinite(Date.parse(deadline)) ? deadline : null;
}

/**
 * Resolve the published civil date at midnight in the season's zone.
 * @param day - ISO civil date (YYYY-MM-DD).
 * @param zone - UTC offset or IANA timezone.
 * @returns Absolute ISO timestamp, or null for an invalid date or zone.
 */
function seasonMidnight(day: string, zone: string): string | null {
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !zone) return null;
  const stamp = `${day}T00:00:00`;
  const utc = Date.parse(`${stamp}Z`);
  if (!Number.isFinite(utc) || new Date(utc).toISOString().slice(0, 10) !== day)
    return null;
  if (/^[+-](?:0\d|1[0-3]):[0-5]\d$|^[+-]14:00$/.test(zone))
    return `${stamp}${zone}`;

  try {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      timeZoneName: "longOffset",
    });
    // Recheck the offset at local midnight in case of a daylight-saving change.
    let instant = utc;
    for (let i = 0; i < 3; i++) {
      const label = format
        .formatToParts(instant)
        .find((part) => part.type === "timeZoneName")?.value;
      const candidate = `${stamp}${label === "GMT" ? "Z" : label?.slice(3)}`;
      const next = Date.parse(candidate);
      if (next === instant) return candidate;
      instant = next;
    }
  } catch {
    // Ignore an invalid source zone instead of using the browser's timezone.
  }
  return null;
}

/** Collect visible scheduled launches independently of scoring access. */
export function scheduledStarts(seasons: unknown[]): string[] {
  const starts: string[] = [];
  for (const item of seasons) {
    if (!item || typeof item !== "object") continue;
    const season = item as Partial<ArcadeSeasonMetadata>;
    if (
      season.status !== "scheduled" ||
      season.visible !== true ||
      typeof season.startsAt !== "string" ||
      typeof season.timezone !== "string"
    )
      continue;
    const start = seasonMidnight(season.startsAt, season.timezone);
    if (start && !(season.endsAt && season.endsAt < season.startsAt))
      starts.push(start);
  }
  return starts.sort((a, b) => Date.parse(a) - Date.parse(b));
}
export type DeadlineSource =
  "estimate" | "env" | "remote" | "hub" | "season-fallback" | "unconfigured";
export type ResolvedDeadline = {
  deadline: string | null;
  source: DeadlineSource;
};

/**
 * Require an absolute ISO timestamp, so server and browser timezones agree.
 * @param value - Candidate deadline.
 * @returns Valid timestamp or null.
 */
export function validatedDeadline(
  value: string | null | undefined,
): string | null {
  const candidate = value?.trim() ?? "";
  if (
    !/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.test(
      candidate,
    )
  ) {
    return null;
  }
  const date = candidate.slice(0, 10);
  if (new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date)
    return null;
  return Number.isFinite(Date.parse(candidate)) ? candidate : null;
}

/** Preserve production precedence: real Remote Config, explicit env, then Hub/legacy fallback. */
export function preferredArcadeDeadline(
  configured: ResolvedDeadline,
  hub: ResolvedDeadline | null,
): ResolvedDeadline {
  if (configured.source === "remote" || configured.source === "env")
    return configured;
  return hub ?? configured;
}

export type HubSchedule = ResolvedDeadline & { starts: string[] };

// Display only. Neither the scoring window nor profile access depends on this estimate.
export const ESTIMATED_ARCADE_START = "2027-01-05T00:00:00+05:30";

/** Resolve the display target without changing the selected scoring season. */
export function arcadeTarget(
  configured: ResolvedDeadline,
  hub: HubSchedule | null,
  remoteStart: string | null | undefined,
  now: number,
): ResolvedDeadline & { upcoming?: boolean } {
  const start = hub?.starts.find((value) => Date.parse(value) > now);
  if (start) return { deadline: start, source: "hub", upcoming: true };
  const remote = validatedDeadline(remoteStart);
  if (remote && Date.parse(remote) > now) {
    return { deadline: remote, source: "remote", upcoming: true };
  }
  // An expired override must not suppress the new active season.
  const preferred = preferredArcadeDeadline(configured, hub);
  for (const target of [preferred, hub]) {
    if (target?.deadline && Date.parse(target.deadline) > now) {
      return { deadline: target.deadline, source: target.source };
    }
  }
  if (
    now < Date.parse(ESTIMATED_ARCADE_START) &&
    !remote &&
    !hub?.starts.length
  ) {
    return {
      deadline: ESTIMATED_ARCADE_START,
      source: "estimate",
      upcoming: true,
    };
  }
  return { deadline: null, source: preferred.source };
}
