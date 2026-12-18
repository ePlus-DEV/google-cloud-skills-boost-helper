import type { ArcadeData } from "../types";

/** Known Arcade 2026 cutoff; never fabricate a future deadline from the year. */
export const LEGACY_ARCADE_DEADLINE = "2026-12-25T23:59:59+05:00";

export type BonusMilestoneRequestContext = {
  bonusMilestoneCompleted: boolean;
  bonusMilestoneSeasonId?: string;
  bonusMilestonePeriod?: string;
};

const LEGACY_FACILITATOR_PERIOD = "2026-07-13::2026-09-14";

/**
 * Read the exact Facilitator window returned by the Hub.
 * @param arcadeData - Saved API response for the relevant profile.
 * @returns Date pair or null when the period is unknown.
 */
export function getFacilitatorPeriod(
  arcadeData?: ArcadeData | null,
): string | null {
  const startsAt = String(arcadeData?.facilitator?.startsAt ?? "").trim();
  const endsAt = String(arcadeData?.facilitator?.endsAt ?? "").trim();
  return startsAt && endsAt ? `${startsAt}::${endsAt}` : null;
}

/**
 * Scope a self-reported claim to its original season and Facilitator window.
 * @param arcadeData - Saved response for the same profile.
 * @param completed - Explicit locally recorded confirmation.
 * @param requestedSeason - Optional pinned season ID; never send another season's claim.
 * @returns Context to be included in the signed request.
 */
export function buildBonusMilestoneRequestContext(
  arcadeData: ArcadeData | null | undefined,
  completed: boolean,
  requestedSeason?: string,
): BonusMilestoneRequestContext {
  const period = getFacilitatorPeriod(arcadeData);
  const seasonId =
    arcadeData?.season?.id ||
    (period === LEGACY_FACILITATOR_PERIOD ? "2026" : undefined);

  if (
    !completed ||
    !period ||
    !seasonId ||
    (requestedSeason && requestedSeason !== seasonId)
  ) {
    return { bonusMilestoneCompleted: false };
  }

  return {
    bonusMilestoneCompleted: true,
    bonusMilestoneSeasonId: seasonId,
    bonusMilestonePeriod: period,
  };
}

/**
 * Reject a pinned-season result if an old API ignored the requested season.
 * @param arcadeData - Received score response.
 * @param requestedSeason - Optional pinned season ID.
 * @returns True for current-mode or a matching explicit result (legacy 2026 allowed).
 */
export function matchesRequestedArcadeSeason(
  arcadeData: ArcadeData,
  requestedSeason?: string,
): boolean {
  if (!requestedSeason) return true;
  return (
    arcadeData.season?.id === requestedSeason ||
    (!arcadeData.season && requestedSeason === "2026")
  );
}
