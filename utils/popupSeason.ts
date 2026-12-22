import type { ArcadeSeasonOption } from "./arcadeSeasonStorage";

type Option = ArcadeSeasonOption & { visible?: boolean };

/** Show history only when the Hub offers a distinct alternative. */
function eligible(options: Option[]): Option[] {
  const choices = options.filter(
    (s) =>
      s.queryEnabled &&
      s.visible !== false &&
      s.status !== "scheduled" &&
      s.id.trim() &&
      !/^2025(?:-|$)/.test(s.id),
  );
  return choices;
}

export function defaultSeason(options: Option[]): Option | undefined {
  const choices = eligible(options);
  return (
    choices.find((s) => s.isDefault) ??
    choices.find((s) => s.status === "active") ??
    choices[0]
  );
}

export function popupSeason(options: Option[]): Option | undefined {
  const choices = eligible(options);
  if (new Set(choices.map((s) => s.id)).size < 2) return undefined;
  return defaultSeason(choices);
}

/** Don't offer a link to web history when the destination is disabled. */
export async function popupHistoryEnabled(
  read: (key: string) => Promise<boolean>,
): Promise<boolean> {
  const flags = await Promise.all([
    read("arcade_season_history_enabled"),
    read("arcade_season_web_enabled"),
    read("arcade_season_extension_enabled"),
  ]);
  return flags.every(Boolean);
}

export function seasonTiers(season?: {
  id: string;
  tiers?: { points: number; league: string }[];
}) {
  if (!season || season.id === "2026") return undefined;
  if (!Array.isArray(season.tiers)) return [];
  return season.tiers
    .filter(
      (t) =>
        t &&
        Number.isFinite(t.points) &&
        t.points > 0 &&
        typeof t.league === "string" &&
        t.league.trim(),
    )
    .map(({ points, league }) => ({ points, league }))
    .sort((a, b) => a.points - b.points);
}
