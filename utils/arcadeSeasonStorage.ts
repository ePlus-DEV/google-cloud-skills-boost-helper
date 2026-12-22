import { storage } from "wxt/utils/storage";
import type { ArcadeData } from "../types";

const SEASON_KEY = "local:arcadeSeasonChoiceV1" as const;
const SNAPSHOT_PREFIX = "local:arcadeSeasonSnapshotV1";
export type ArcadeSeasonOption = {
  id: string;
  name: string;
  status: string;
  queryEnabled: boolean;
  isDefault?: boolean;
};

/** Empty string means Hub chooses its current/default season. */
export async function selectedArcadeSeason(): Promise<string> {
  return (await storage.getItem<string>(SEASON_KEY)) || "";
}
export async function setSelectedArcadeSeason(season: string): Promise<void> {
  await storage.setItem(SEASON_KEY, season);
}
function seasonSnapshotKey(
  profileUrl: string,
  season: string,
): `local:${string}` {
  return `${SNAPSHOT_PREFIX}:${encodeURIComponent(profileUrl.toLowerCase())}:${encodeURIComponent(season)}` as `local:${string}`;
}
export function belongsToSeason(data: ArcadeData, season: string): boolean {
  if (!season) return true;
  return data.season?.id === season || (!data.season?.id && season === "2026");
}
export async function loadArcadeSeasonSnapshot(
  profileUrl: string,
  season: string,
): Promise<ArcadeData | null> {
  if (!profileUrl || !season) return null;
  const data = await storage.getItem<ArcadeData>(
    seasonSnapshotKey(profileUrl, season),
  );
  return data && belongsToSeason(data, season) ? data : null;
}
export async function saveArcadeSeasonSnapshot(
  profileUrl: string,
  data: ArcadeData,
): Promise<void> {
  if (!profileUrl) return;
  const season = data.season?.id || "2026";
  await storage.setItem(seasonSnapshotKey(profileUrl, season), data);
}
export async function getQueryableArcadeSeasons(): Promise<
  ArcadeSeasonOption[]
> {
  const configured = String(import.meta.env.WXT_ARCADE_POINT_URL || "").trim();
  if (!configured) return [];
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    return [];
  }
  if (
    ![
      "/api/arcade",
      "/api/arcade/",
      "/api/v3/arcade",
      "/api/v3/arcade/",
    ].includes(url.pathname)
  )
    return [];
  url.pathname = "/api/arcade/seasons";
  const response = await fetch(url.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error("Hub season registry unavailable");
  const raw: unknown = await response.json();
  if (
    !raw ||
    typeof raw !== "object" ||
    !Array.isArray((raw as { seasons?: unknown }).seasons)
  )
    return [];
  const defaultId = (raw as { defaultSeasonId?: string | null })
    .defaultSeasonId;
  if (defaultId === null) return [];
  return (raw as { seasons: unknown[] }).seasons
    .filter((item): item is ArcadeSeasonOption => {
      if (!item || typeof item !== "object") return false;
      const value = item as Record<string, unknown>;
      return (
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        typeof value.queryEnabled === "boolean"
      );
    })
    .map((item) => ({ ...item, isDefault: item.id === defaultId }));
}
