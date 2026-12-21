import { expect, it } from "vitest";
import { popupSeason } from "../../utils/popupSeason";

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
