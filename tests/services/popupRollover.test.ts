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
  history: vi.fn(() => Promise.resolve(true)),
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
  default: { refreshBadgeForActiveAccount: vi.fn(() => Promise.resolve()) },
}));
vi.mock("../../services/firebaseService", () => ({
  default: {
    isInitialized: () => true,
    historyFlag: hub.history,
    getBooleanParam: () => Promise.resolve(true),
  },
}));
vi.mock("../../services/badgeService", () => ({
  default: { renderBadges: vi.fn() },
}));

/**
 * Find a required popup fixture element.
 * @param id - Element identifier.
 * @returns Matching popup element.
 * @throws When the fixture lacks the element.
 */
function requirePopupElement(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing popup element: ${id}`);
  return element;
}

/**
 * Read the rendered popup label.
 * @param id - Label identifier.
 * @returns Trimmed label text.
 */
function readPopupText(id: string): string {
  return requirePopupElement(id).textContent.trim();
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
  Popup.currentAccount = null;
  Popup.profileUrl = "";
  Popup.registry = null;
});

it.each([110, 120])(
  "with %i base points one popup follows 2026 → gap → S1 → gap → S2 without leaking scores, tiers or bonuses",
  async (base) => {
    hub.history.mockResolvedValue(true);
    await fakeBrowser.storage.local.clear();
    vi.spyOn(fakeBrowser.i18n, "getMessage").mockReturnValue("");
    vi.stubEnv("WXT_ARCADE_POINT_URL", "https://example.test/api/v3/arcade");
    const html = readFileSync("entrypoints/popup/index.html", "utf8");
    document.body.innerHTML = new DOMParser().parseFromString(
      html,
      "text/html",
    ).body.innerHTML;
    const panel = requirePopupElement("popup-arcade-season-panel");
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
    vi.spyOn(UI, "startFacilitatorCountdown").mockImplementation(() =>
      Promise.resolve(),
    );
    vi.spyOn(UI, "updateMilestoneSection").mockImplementation(() =>
      Promise.resolve(),
    );
    vi.spyOn(UI, "updateMilestoneData").mockImplementation(() => undefined);
    const legacy = vi
      .spyOn(UI, "getArcadeMilestones")
      .mockResolvedValue([{ points: 50, league: "Legacy league" }]);
    const ids = ["2026", "2027-s1", "2027-s2"];
    let index = 0;
    let gap = false;
    /** @returns Registry entries at the simulated transition. */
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
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              defaultSeasonId: ids[index],
              activeSeasonId: gap ? null : ids[index],
              seasons: seasons(),
            }),
        }),
      ),
    );
    /**
     * Build a Hub score for the simulated season.
     * @param i - Season index.
     * @returns Score response fixture.
     */
    const result = (i: number) => ({
      season: seasons()[i],
      arcadePoints: { totalPoints: [base, 31, 0][i] },
      faciCounts: { bonusMilestonePoints: 10 },
      badges: [],
      userDetails: { userName: "A" },
    });
    hub.score.mockImplementation(() => Promise.resolve(result(index)));
    await setSelectedArcadeSeason("2026");
    await Popup.initializeSeasonStatus();
    expect(await selectedArcadeSeason()).toBe("");
    await Popup.refreshData();
    expect(readPopupText("arcade-points")).toBe(String(base + 10));
    expect(readPopupText("current-level")).toContain("Legacy league");
    expect(panel.hidden).toBe(true);
    gap = true;
    await Popup.refreshData();
    expect(readPopupText("arcade-points")).toBe(String(base + 10));
    expect(panel.hidden).toBe(true);
    // A stale response from another season cannot overwrite the confirmed total.
    const saved = hub.save.mock.calls.length;
    hub.score.mockResolvedValueOnce({
      ...result(1),
      arcadePoints: { totalPoints: 114 },
    });
    await Popup.refreshData();
    expect(hub.save).toHaveBeenCalledTimes(saved);
    expect(
      (await loadArcadeSeasonSnapshot(url, "2026"))?.arcadePoints?.totalPoints,
    ).toBe(base);
    expect(readPopupText("arcade-points")).toBe(String(base + 10));
    const calls = legacy.mock.calls.length;
    index = 1;
    gap = false;
    await Popup.initializeSeasonStatus();
    expect(
      await Popup.validSnapshot(url, Popup.currentAccount.arcadeData),
    ).toBeNull();
    await Popup.refreshData();
    expect(readPopupText("arcade-points")).toBe("31");
    expect(readPopupText("current-level")).toContain("S1 league");
    expect(panel.hidden).toBe(false);
    expect(readPopupText("popup-arcade-season-current")).toContain("2027-s1");
    gap = true;
    await Popup.refreshData();
    expect(readPopupText("arcade-points")).toBe("31");
    index = 2;
    gap = false;
    const saves = hub.save.mock.calls.length;
    hub.score.mockResolvedValueOnce(result(1));
    await Popup.refreshData();
    expect(hub.save).toHaveBeenCalledTimes(saves);
    expect(readPopupText("current-level")).not.toContain("S1 league");
    expect(await loadArcadeSeasonSnapshot(url, "2027-s2")).toBeNull();
    await Popup.refreshData();
    expect(readPopupText("popup-arcade-season-current")).toContain("2027-s2");
    expect(readPopupText("arcade-points")).toBe("0");
    expect(readPopupText("current-level")).toContain("Tiers pending");
    expect(legacy).toHaveBeenCalledTimes(calls);
    expect(hub.score.mock.calls.at(-1)?.[0]).toBe(url);
    expect(hub.score.mock.calls.at(-1)?.[1]).toBeUndefined();
    for (const [i, id] of ids.entries()) {
      const snapshot = await loadArcadeSeasonSnapshot(url, id);
      expect(snapshot?.arcadePoints?.totalPoints).toBe([base, 31, 0][i]);
      expect(await loadArcadeSeasonSnapshot(`${url}-B`, id)).toBeNull();
    }
    hub.history.mockResolvedValue(false);
    await Popup.refreshData();
    expect(panel.hidden).toBe(true);
    expect(readPopupText("arcade-points")).toBe("0");

    // The season changes while the score request is pending.
    index = 1;
    hub.score.mockImplementationOnce(() => {
      const previous = result(1);
      index = 2;
      return Promise.resolve(previous);
    });
    const writes = hub.save.mock.calls.length;
    await Popup.refreshData();
    expect(hub.save).toHaveBeenCalledTimes(writes);
    expect(readPopupText("arcade-points")).toBe("0");

    // Hub rolls back. Only the matching snapshot may be restored.
    index = 1;
    hub.score.mockResolvedValueOnce(null);
    await Popup.refreshData();
    expect(readPopupText("arcade-points")).toBe("31");
    expect(readPopupText("current-level")).toContain("S1 league");
    expect(hub.save).toHaveBeenCalledTimes(writes);
    hub.history.mockRejectedValueOnce(new Error("remote timeout"));
    await Popup.refreshData();
    expect(panel.hidden).toBe(true);
    expect(readPopupText("arcade-points")).toBe("31");
  },
);
