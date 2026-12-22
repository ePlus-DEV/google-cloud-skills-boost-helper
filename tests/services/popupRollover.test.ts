import { fakeBrowser } from "wxt/testing/fake-browser";
import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import Popup from "../../services/popupService";
import UI from "../../services/popupUIService";
import {
  loadArcadeSeasonSnapshot,
  setSelectedArcadeSeason,
  selectedArcadeSeason,
} from "../../utils/arcadeSeasonStorage";

const hub = vi.hoisted(() => ({
  score: vi.fn(),
  save: vi.fn(),
  history: vi.fn(async () => true),
}));
vi.mock("../../services/arcadeApiService", () => ({
  default: { fetchArcadeData: hub.score },
}));
vi.mock("../../services/accountService", () => ({
  default: {
    updateAccountArcadeData: hub.save,
    extractUserDetails: () => null,
  },
}));
vi.mock("../../services/storageService", () => ({
  default: { refreshBadgeForActiveAccount: vi.fn() },
}));
vi.mock("../../services/firebaseService", () => ({
  default: {
    isInitialized: () => true,
    historyFlag: hub.history,
    getBooleanParam: async () => true,
  },
}));
vi.mock("../../services/badgeService", () => ({
  default: { renderBadges: vi.fn() },
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
  Popup.currentAccount = null;
  Popup.profileUrl = "";
  Popup.registry = null;
});

it("one popup follows 2026 → gap → S1 → gap → S2 without leaking scores, tiers or bonuses", async () => {
  vi.spyOn(fakeBrowser.i18n, "getMessage").mockReturnValue("");
  vi.stubEnv("WXT_ARCADE_POINT_URL", "https://example.test/api/v3/arcade");
  const html = readFileSync("entrypoints/popup/index.html", "utf8");
  document.body.innerHTML = new DOMParser().parseFromString(
    html,
    "text/html",
  ).body.innerHTML;
  const panel = document.getElementById("popup-arcade-season-panel")!;
  const text = (id: string) => document.getElementById(id)!.textContent?.trim();
  const url = "https://www.skills.google/public_profiles/test-rollover";
  Popup.profileUrl = url;
  Popup.currentAccount = {
    id: "A",
    name: "A",
    profileUrl: url,
    createdAt: "2026-01-01",
    lastUsed: "2026-12-20",
    facilitatorProgram: true,
  };
  vi.spyOn(UI, "startFacilitatorCountdown").mockResolvedValue(undefined);
  vi.spyOn(UI, "updateMilestoneSection").mockResolvedValue(undefined);
  vi.spyOn(UI, "updateMilestoneData").mockImplementation(() => {});
  const legacy = vi
    .spyOn(UI, "getArcadeMilestones")
    .mockResolvedValue([{ points: 50, league: "Legacy league" }]);
  const ids = ["2026", "2027-s1", "2027-s2"];
  let index = 0;
  let gap = false;
  const seasons = () =>
    ids.map((id, i) => ({
      id,
      name: id,
      visible: true,
      queryEnabled: i <= index,
      status:
        i > index ? "scheduled" : i === index && !gap ? "active" : "ended",
      tiers: i === 1 ? [{ points: 10, league: "S1 league" }] : [],
    }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        defaultSeasonId: ids[index],
        activeSeasonId: gap ? null : ids[index],
        seasons: seasons(),
      }),
    })),
  );
  const result = (i: number) => ({
    season: seasons()[i],
    arcadePoints: { totalPoints: [110, 31, 0][i] },
    faciCounts: { bonusMilestonePoints: 10 },
    badges: [],
    userDetails: { userName: "A" },
  });
  hub.score.mockImplementation(async () => result(index));
  await setSelectedArcadeSeason("2026");
  await Popup.initializeSeasonStatus();
  expect(await selectedArcadeSeason()).toBe("");
  await Popup.refreshData();
  expect(text("arcade-points")).toBe("120");
  expect(text("current-level")).toContain("Legacy league");
  expect(panel.hidden).toBe(true);
  gap = true;
  await Popup.refreshData();
  expect(text("arcade-points")).toBe("120");
  expect(panel.hidden).toBe(true);
  const calls = legacy.mock.calls.length;
  index = 1;
  gap = false;
  await Popup.initializeSeasonStatus();
  expect(
    await Popup.validSnapshot(url, Popup.currentAccount?.arcadeData),
  ).toBeNull();
  await Popup.refreshData();
  expect(text("arcade-points")).toBe("31");
  expect(text("current-level")).toContain("S1 league");
  expect(panel.hidden).toBe(false);
  expect(text("popup-arcade-season-current")).toContain("2027-s1");
  gap = true;
  await Popup.refreshData();
  expect(text("arcade-points")).toBe("31");
  index = 2;
  gap = false;
  const saves = hub.save.mock.calls.length;
  hub.score.mockResolvedValueOnce(result(1));
  await Popup.refreshData();
  expect(hub.save).toHaveBeenCalledTimes(saves);
  expect(text("current-level")).not.toContain("S1 league");
  expect(await loadArcadeSeasonSnapshot(url, "2027-s2")).toBeNull();
  await Popup.refreshData();
  expect(text("popup-arcade-season-current")).toContain("2027-s2");
  expect(text("arcade-points")).toBe("0");
  expect(text("current-level")).toContain("Tiers pending");
  expect(legacy).toHaveBeenCalledTimes(calls);
  expect(hub.score).toHaveBeenLastCalledWith(url, undefined);
  for (const [i, id] of ids.entries()) {
    const snapshot = await loadArcadeSeasonSnapshot(url, id);
    expect(snapshot?.arcadePoints?.totalPoints).toBe([110, 31, 0][i]);
    expect(await loadArcadeSeasonSnapshot(url + "-B", id)).toBeNull();
  }
  hub.history.mockResolvedValue(false);
  await Popup.refreshData();
  expect(panel.hidden).toBe(true);
  expect(text("arcade-points")).toBe("0");
});
