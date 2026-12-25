import { describe, expect, it } from "vitest";
import {
  buildBonusMilestoneRequestContext,
  matchesRequestedArcadeSeason,
} from "../../utils/arcadeSeason";
import type { ArcadeData } from "../../types";

const legacy: ArcadeData = {
  facilitator: { startsAt: "2026-07-13", endsAt: "2026-09-14" },
};
const future: ArcadeData = {
  season: {
    id: "2027-s1",
    name: "Fixture",
    startsAt: "2027-01-10",
    endsAt: "2027-06-20",
    endsAtTimestamp: "2027-06-20T23:59:59+07:00",
    timezone: "Asia/Ho_Chi_Minh",
    status: "active",
    earningOpen: true,
    queryEnabled: true,
    visible: true,
    rulesetStatus: "stable",
    tiers: [],
  },
  facilitator: { startsAt: "2027-01-10", endsAt: "2027-06-20" },
};

describe("Arcade season request safety", () => {
  it("scopes a legacy 2026 claim to its exact known window", () => {
    expect(buildBonusMilestoneRequestContext(legacy, true)).toEqual({
      bonusMilestoneCompleted: true,
      bonusMilestoneSeasonId: "2026",
      bonusMilestonePeriod: "2026-07-13::2026-09-14",
    });
  });

  it("does not carry old confirmations to a pinned future season", () => {
    expect(buildBonusMilestoneRequestContext(legacy, true, "2027-s1")).toEqual({
      bonusMilestoneCompleted: false,
    });
    expect(buildBonusMilestoneRequestContext(future, true)).toEqual({
      bonusMilestoneCompleted: true,
      bonusMilestoneSeasonId: "2027-s1",
      bonusMilestonePeriod: "2027-01-10::2027-06-20",
    });
    expect(buildBonusMilestoneRequestContext(future, false)).toEqual({
      bonusMilestoneCompleted: false,
    });
  });

  it("fails closed for a cached response with unknown claim scope", () => {
    expect(buildBonusMilestoneRequestContext({}, true)).toEqual({
      bonusMilestoneCompleted: false,
    });
    expect(
      buildBonusMilestoneRequestContext(
        { facilitator: future.facilitator },
        true,
      ),
    ).toEqual({
      bonusMilestoneCompleted: false,
    });
  });

  it("never displays a different season as a pinned score", () => {
    expect(matchesRequestedArcadeSeason(future, "2027-s1")).toBe(true);
    expect(matchesRequestedArcadeSeason(future, "2027-s2")).toBe(false);
    expect(matchesRequestedArcadeSeason(legacy, "2027-s1")).toBe(false);
    expect(matchesRequestedArcadeSeason(legacy, "2026")).toBe(true);
    expect(matchesRequestedArcadeSeason(future)).toBe(true);
    expect(matchesRequestedArcadeSeason(future, "   ")).toBe(true);
    expect(matchesRequestedArcadeSeason({ season: {} as never }, "2026")).toBe(
      true,
    );
    expect(matchesRequestedArcadeSeason(future, " 2027-s1 ")).toBe(true);
  });
});
