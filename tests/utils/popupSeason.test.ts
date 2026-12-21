import { expect, it } from "vitest";
import { popupSeason, popupHistoryEnabled } from "../../utils/popupSeason";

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
  expect(await popupHistoryEnabled(async () => true)).toBe(true);
  for (const disabled of [
    "arcade_season_history_enabled",
    "arcade_season_web_enabled",
    "arcade_season_extension_enabled",
  ]) {
    expect(await popupHistoryEnabled(async (key) => key !== disabled)).toBe(
      false,
    );
  }
});
