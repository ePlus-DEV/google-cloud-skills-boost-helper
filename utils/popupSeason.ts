import type { ArcadeSeasonOption } from "./arcadeSeasonStorage";

type Option = ArcadeSeasonOption & { visible?: boolean };

/**
 * Keep seasons that may be offered for history: queryable, visible, not scheduled, and not legacy 2025.
 *
 * @param options - Season options reported by the Hub registry.
 * @returns The eligible season options, in registry order.
 */
function eligible(options: Option[]): Option[] {
  const choices = options.filter(
    (s) =>
      s.queryEnabled &&
      s.visible !== false &&
      ["active", "ended", "paused"].includes(s.status) &&
      s.id.trim() &&
      !/^2025(?:-|$)/.test(s.id),
  );
  return choices;
}

/**
 * Use a unique Hub default, a single active season or one unambiguous eligible season.
 *
 * @param options - Season options reported by the Hub registry.
 * @returns The default eligible season, or undefined when none is eligible.
 */
export function defaultSeason(options: Option[]): Option | undefined {
  const choices = eligible(options);
  const defaults = options.filter((option) => option.isDefault);
  if (defaults.length) {
    return defaults.length === 1 && choices.includes(defaults[0])
      ? defaults[0]
      : undefined;
  }
  const active = choices.filter((option) => option.status === "active");
  if (active.length === 1) return active[0];
  return choices.length === 1 ? choices[0] : undefined;
}

/**
 * Pick the season to label in the popup, only when history offers a distinct alternative season.
 *
 * @param options - Season options reported by the Hub registry.
 * @returns The default season when at least two distinct eligible seasons exist, otherwise undefined.
 */
export function popupSeason(options: Option[]): Option | undefined {
  const choices = eligible(options);
  if (new Set(choices.map((s) => s.id)).size < 2) return undefined;
  return defaultSeason(choices);
}

/**
 * Check the master, destination, and popup switches before offering a link to web history.
 *
 * @param read - Reader for one boolean Remote Config flag.
 * @returns True only when every history switch is enabled.
 */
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

/**
 * Normalize a split season's reward tiers, never reusing the legacy 2026 tiers.
 *
 * @param season - Season identity and its Hub-reported tiers, when available.
 * @returns Sorted valid tiers for a split season, an empty list when it reports none, or undefined for legacy seasons.
 */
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
