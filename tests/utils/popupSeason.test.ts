import { expect, it } from "vitest";
import {
  defaultSeason,
  seasonTiers,
  popupSeason,
  popupHistoryEnabled,
} from "../../utils/popupSeason";

const current = {
  id: "2026",
  name: "2026",
  status: "active",
  queryEnabled: true,
};
const ended = { ...current, status: "ended" };
const next = { ...current, id: "2027-s1", name: "S1" };

it("hides history before launch and during the gap", () => {
  expect(popupSeason([])).toBeUndefined();
  expect(popupSeason([current])).toBeUndefined();
  expect(
    popupSeason([
      ended,
      ended,
      { ...ended, id: "2025-s1" },
      { ...ended, id: "2025-s2" },
      { ...next, status: "scheduled" },
      { ...next, visible: false },
      { ...next, queryEnabled: false },
    ]),
  ).toBeUndefined();
});

it("shows history only with two distinct queryable seasons", () => {
  expect(popupSeason([ended, next])).toBe(next);
  expect(
    popupSeason([next, { ...ended, queryEnabled: false }]),
  ).toBeUndefined();
});

it("respects the master, destination and popup switches", async () => {
  expect(await popupHistoryEnabled(() => Promise.resolve(true))).toBe(true);
  for (const disabled of [
    "arcade_season_history_enabled",
    "arcade_season_web_enabled",
    "arcade_season_extension_enabled",
  ]) {
    expect(
      await popupHistoryEnabled((key) => Promise.resolve(key !== disabled)),
    ).toBe(false);
  }
});

it("uses Hub defaults independently of popup history visibility", () => {
  expect(defaultSeason([current])?.id).toBe("2026");
  expect(defaultSeason([ended, next])?.id).toBe("2027-s1");
  expect(
    defaultSeason([next, { ...next, id: "2027-s2", isDefault: true }])?.id,
  ).toBe("2027-s2");
  expect(defaultSeason([])).toBeUndefined();
});

it("never reuses legacy rewards for a split season", () => {
  expect(seasonTiers(current)).toBeUndefined();
  expect(seasonTiers(next)).toEqual([]);
  expect(
    seasonTiers({
      ...next,
      tiers: [
        { points: 80, league: "B" },
        { points: 40, league: "A" },
      ],
    }),
  ).toEqual([
    { points: 40, league: "A" },
    { points: 80, league: "B" },
  ]);
});

it("does not guess from conflicting active seasons, disabled defaults or ambiguous gaps", () => {
  expect(defaultSeason([next, current])).toBeUndefined();
  expect(defaultSeason([ended, { ...next, status: "ended" }])).toBeUndefined();
  expect(
    defaultSeason([ended, { ...next, queryEnabled: false, isDefault: true }]),
  ).toBeUndefined();
  expect(
    defaultSeason([
      { ...next, isDefault: true },
      { ...current, isDefault: true },
    ]),
  ).toBeUndefined();
  expect(defaultSeason([{ ...next, status: "unknown" }])).toBeUndefined();
  expect(defaultSeason([ended])).toBe(ended);
});
