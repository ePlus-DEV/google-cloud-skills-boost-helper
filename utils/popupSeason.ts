import type { ArcadeSeasonOption } from "./arcadeSeasonStorage";

type Option = ArcadeSeasonOption & { visible?: boolean };

/** Show history only when the Hub offers a distinct alternative. */
export function popupSeason(options: Option[]): Option | undefined {
  const choices = options.filter(
    (s) =>
      s.queryEnabled &&
      s.visible !== false &&
      s.status !== "scheduled" &&
      s.id.trim() &&
      !/^2025(?:-|$)/.test(s.id),
  );
  if (new Set(choices.map((s) => s.id)).size < 2) return undefined;
  return choices.find((s) => s.status === "active") ?? choices[0];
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
