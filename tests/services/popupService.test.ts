import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Account, ArcadeData } from "../../types";

const mockedDeps = vi.hoisted(() => ({
  fetchArcadeData: vi.fn(),
  getActiveAccount: vi.fn(),
  getAllAccounts: vi.fn(),
  getAccountById: vi.fn(),
  setActiveAccount: vi.fn(),
  updateAccountArcadeData: vi.fn(),
  extractUserDetails: vi.fn(() => null),
  getArcadeData: vi.fn(),
  getProfileUrl: vi.fn(),
  saveArcadeData: vi.fn(),
  initializeMigration: vi.fn(() => Promise.resolve()),
  refreshBadgeForActiveAccount: vi.fn(() => Promise.resolve()),
  updateMainUI: vi.fn(() => Promise.resolve()),
  updateMilestoneSection: vi.fn(() => Promise.resolve()),
  showLoadingState: vi.fn(),
  showErrorState: vi.fn(),
  showNumbersSkeleton: vi.fn(),
  hideNumbersSkeleton: vi.fn(),
  toggleClass: vi.fn(),
  toggleButtonState: vi.fn(),
  renderBadges: vi.fn(),
  markdownInitialize: vi.fn(),
  markdownLoadAndRender: vi.fn(() => Promise.resolve()),
  sendRuntimeMessage: vi.fn(() => Promise.resolve()),
}));

vi.mock("../../services/arcadeApiService", () => ({
  default: { fetchArcadeData: mockedDeps.fetchArcadeData },
}));

vi.mock("../../services/accountService", () => ({
  default: {
    getActiveAccount: mockedDeps.getActiveAccount,
    getAllAccounts: mockedDeps.getAllAccounts,
    getAccountById: mockedDeps.getAccountById,
    setActiveAccount: mockedDeps.setActiveAccount,
    updateAccountArcadeData: mockedDeps.updateAccountArcadeData,
    extractUserDetails: mockedDeps.extractUserDetails,
  },
}));

vi.mock("../../services/storageService", () => ({
  default: {
    getArcadeData: mockedDeps.getArcadeData,
    getProfileUrl: mockedDeps.getProfileUrl,
    saveArcadeData: mockedDeps.saveArcadeData,
    initializeMigration: mockedDeps.initializeMigration,
    refreshBadgeForActiveAccount: mockedDeps.refreshBadgeForActiveAccount,
  },
}));

vi.mock("../../services/popupUIService", () => ({
  default: {
    updateMainUI: mockedDeps.updateMainUI,
    updateMilestoneSection: mockedDeps.updateMilestoneSection,
    showLoadingState: mockedDeps.showLoadingState,
    showErrorState: mockedDeps.showErrorState,
    showNumbersSkeleton: mockedDeps.showNumbersSkeleton,
    hideNumbersSkeleton: mockedDeps.hideNumbersSkeleton,
    toggleClass: mockedDeps.toggleClass,
    toggleButtonState: mockedDeps.toggleButtonState,
    querySelector: (selector: string) => document.querySelector(selector),
    updateElementText: vi.fn(),
  },
}));

vi.mock("../../services/badgeService", () => ({
  default: { renderBadges: mockedDeps.renderBadges },
}));

vi.mock("../../services/markdownService", () => ({
  default: {
    initialize: mockedDeps.markdownInitialize,
    loadAndRender: mockedDeps.markdownLoadAndRender,
  },
}));

vi.mock("../../services/runtimeMessage", () => ({
  default: mockedDeps.sendRuntimeMessage,
}));

vi.mock("../../utils/arcadeSeasonStorage", () => ({
  selectedArcadeSeason: vi.fn().mockResolvedValue(""),
  setSelectedArcadeSeason: vi.fn(() => Promise.resolve()),
  loadArcadeSeasonSnapshot: vi.fn().mockResolvedValue(null),
  saveArcadeSeasonSnapshot: vi.fn(() => Promise.resolve()),
  belongsToSeason: (data: ArcadeData, id: string) =>
    !id || (data.season?.id ?? "2026") === id,
  getQueryableArcadeSeasons: vi
    .fn()
    .mockResolvedValue([
      { id: "2026", name: "2026", status: "active", queryEnabled: true },
    ]),
}));

import {
  getQueryableArcadeSeasons,
  saveArcadeSeasonSnapshot,
} from "../../utils/arcadeSeasonStorage";
import PopupService from "../../services/popupService";

/**
 * Build a minimal Account fixture for PopupService concurrency tests.
 *
 * @param id - Account identifier.
 * @param points - Cached total Arcade points.
 * @returns Account fixture object.
 */
function createAccountFixture(id: string, points: number): Account {
  return {
    id,
    name: `User ${id}`,
    profileUrl: `https://www.skills.google/public_profiles/${id}`,
    createdAt: "2026-01-01T00:00:00.000Z",
    lastUsed: "2026-01-01T00:00:00.000Z",
    facilitatorProgram: true,
    arcadeData: {
      arcadePoints: { totalPoints: points },
      totalArcadePoints: points,
      badges: [],
      lastUpdated: "2026-01-01T00:00:00.000Z",
    },
  };
}

describe("PopupService refresh concurrency and initialization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    PopupService.registry = null;
    document.body.innerHTML = `
      <div id="account-list"></div>
      <span id="account-count"></span>
    `;
    PopupService.profileUrl = "";
    PopupService.currentAccount = null;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("persists to the originating account and skips stale UI update after switching accounts mid-refresh", async () => {
    const accountA = createAccountFixture("accA", 10);
    const accountB = createAccountFixture("accB", 20);
    PopupService.currentAccount = accountA;
    PopupService.profileUrl = accountA.profileUrl;

    let resolveFetch: ((value: ArcadeData) => void) | undefined;
    mockedDeps.fetchArcadeData.mockImplementationOnce(
      () =>
        new Promise<ArcadeData>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const refreshPromise = PopupService.refreshData();
    // Preference lookup is asynchronous. Wait until the request has started
    // before simulating a competing account switch.
    await vi.waitFor(() =>
      expect(mockedDeps.fetchArcadeData).toHaveBeenCalled(),
    );

    // User switches to Account B before Account A's fetch resolves.
    PopupService.currentAccount = accountB;
    PopupService.profileUrl = accountB.profileUrl;

    resolveFetch?.({
      arcadePoints: { totalPoints: 99 },
      totalArcadePoints: 99,
      badges: [],
    });

    await refreshPromise;

    expect(mockedDeps.updateAccountArcadeData).toHaveBeenCalledWith(
      "accA",
      expect.objectContaining({ totalArcadePoints: 99 }),
    );
    expect(mockedDeps.saveArcadeData).not.toHaveBeenCalled();
    expect(mockedDeps.updateMainUI).not.toHaveBeenCalled();
    expect(mockedDeps.refreshBadgeForActiveAccount).not.toHaveBeenCalled();
  });

  it("updates currentAccount.arcadeData on refresh so a later failure keeps the newer snapshot", async () => {
    const account = createAccountFixture("accA", 10);
    PopupService.currentAccount = account;
    PopupService.profileUrl = account.profileUrl;

    mockedDeps.fetchArcadeData.mockResolvedValueOnce({
      arcadePoints: { totalPoints: 75 },
      totalArcadePoints: 75,
      badges: [],
    });
    await PopupService.refreshData();

    mockedDeps.updateMainUI.mockClear();
    mockedDeps.fetchArcadeData.mockResolvedValueOnce(null);
    await PopupService.refreshData();

    expect(mockedDeps.updateMainUI).toHaveBeenCalledWith(
      expect.objectContaining({ totalArcadePoints: 75 }),
      true,
      "User accA",
    );
  });

  it("rejects a previous account season and fails closed without a registry", async () => {
    const account = createAccountFixture("old", 120);
    const season = {
      id: "2027-s1",
      name: "S1",
      status: "active",
      queryEnabled: true,
    };
    PopupService.registry = Promise.resolve([season]);
    await expect(
      PopupService.validSnapshot(account.profileUrl, account.arcadeData),
    ).resolves.toBeNull();
    PopupService.registry = Promise.resolve([]);
    await expect(
      PopupService.validSnapshot(account.profileUrl, account.arcadeData),
    ).resolves.toBeNull();
    PopupService.registry = Promise.reject(new Error("offline"));
    await expect(
      PopupService.validSnapshot(account.profileUrl, account.arcadeData),
    ).resolves.toBeNull();
  });

  it("hydrates cached popup UI without waiting for remote markdown fetch", async () => {
    const account = createAccountFixture("accA", 42);
    mockedDeps.getAllAccounts.mockResolvedValueOnce([account]);
    mockedDeps.getActiveAccount.mockResolvedValue(account);
    mockedDeps.getProfileUrl.mockResolvedValueOnce(account.profileUrl);
    mockedDeps.getArcadeData.mockResolvedValueOnce(account.arcadeData);
    mockedDeps.markdownLoadAndRender.mockReturnValueOnce(
      new Promise<void>((_resolve) => undefined),
    );

    await PopupService.initialize();

    expect(mockedDeps.updateMainUI).toHaveBeenCalledWith(
      account.arcadeData,
      true,
      "User accA",
    );
  });

  it("drops late results before either snapshot or account write", async () => {
    const account = createAccountFixture("race", 1);
    PopupService.currentAccount = account;
    PopupService.profileUrl = account.profileUrl;
    let finishFirst: ((data: ArcadeData) => void) | undefined;
    mockedDeps.fetchArcadeData
      .mockImplementationOnce(
        () =>
          new Promise<ArcadeData>((resolve) => {
            finishFirst = resolve;
          }),
      )
      .mockResolvedValueOnce({ arcadePoints: { totalPoints: 99 } });
    const older = PopupService.refreshData();
    await vi.waitFor(() =>
      expect(mockedDeps.fetchArcadeData).toHaveBeenCalledTimes(1),
    );
    await PopupService.refreshData();
    finishFirst?.({ arcadePoints: { totalPoints: 4 } });
    await older;
    expect(saveArcadeSeasonSnapshot).toHaveBeenCalledTimes(1);
    expect(mockedDeps.updateAccountArcadeData).toHaveBeenCalledTimes(1);
    expect(mockedDeps.updateMainUI).toHaveBeenCalledTimes(1);
    expect(account.arcadeData?.arcadePoints?.totalPoints).toBe(99);
  });

  it("does not overwrite current points when the registry times out and recovers on retry", async () => {
    const account = createAccountFixture("retry", 10);
    PopupService.currentAccount = account;
    PopupService.profileUrl = account.profileUrl;
    vi.mocked(getQueryableArcadeSeasons).mockRejectedValueOnce(
      new Error("timeout"),
    );
    mockedDeps.fetchArcadeData
      .mockResolvedValueOnce({ arcadePoints: { totalPoints: 70 } })
      .mockResolvedValueOnce({ arcadePoints: { totalPoints: 80 } });
    await PopupService.refreshData();
    expect(mockedDeps.showErrorState).toHaveBeenCalled();
    expect(mockedDeps.updateAccountArcadeData).not.toHaveBeenCalled();
    expect(saveArcadeSeasonSnapshot).not.toHaveBeenCalled();
    expect(account.arcadeData?.arcadePoints?.totalPoints).toBe(10);
    await PopupService.refreshData();
    expect(account.arcadeData?.arcadePoints?.totalPoints).toBe(80);
  });

  it("preserves a verified result despite optional storage and badge failures", async () => {
    const account = createAccountFixture("quota", 10);
    PopupService.currentAccount = account;
    PopupService.profileUrl = account.profileUrl;
    mockedDeps.fetchArcadeData.mockResolvedValueOnce({
      arcadePoints: { totalPoints: 0 },
    });
    vi.mocked(saveArcadeSeasonSnapshot).mockRejectedValueOnce(
      new Error("quota"),
    );
    mockedDeps.refreshBadgeForActiveAccount.mockRejectedValueOnce(
      new Error("badge"),
    );
    await PopupService.refreshData();
    expect(account.arcadeData?.arcadePoints?.totalPoints).toBe(0);
    expect(mockedDeps.updateMainUI).toHaveBeenCalledTimes(1);
  });

  it.each([
    {},
    { arcadePoints: { totalPoints: -1 } },
    { arcadePoints: { totalPoints: NaN } },
    { totalArcadePoints: 45, badges: {} },
    { totalArcadePoints: 12, season: { id: 123 } },
  ])(
    "rejects malformed scores without replacing the last verified snapshot %j",
    async (invalid) => {
      const account = createAccountFixture("invalid", 41);
      PopupService.currentAccount = account;
      PopupService.profileUrl = account.profileUrl;
      mockedDeps.fetchArcadeData.mockResolvedValueOnce(invalid);
      await PopupService.refreshData();
      expect(mockedDeps.updateAccountArcadeData).not.toHaveBeenCalled();
      expect(saveArcadeSeasonSnapshot).not.toHaveBeenCalled();
      expect(mockedDeps.updateMainUI).toHaveBeenCalledWith(
        account.arcadeData,
        true,
        "User invalid",
      );
    },
  );

  it("serializes overlapping snapshot writes and keeps the latest account result", async () => {
    const account = createAccountFixture("overlap", 10);
    PopupService.currentAccount = account;
    PopupService.profileUrl = account.profileUrl;
    let finishWrite: (() => void) | undefined;
    vi.mocked(saveArcadeSeasonSnapshot).mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishWrite = resolve;
        }),
    );
    mockedDeps.fetchArcadeData
      .mockResolvedValueOnce({ arcadePoints: { totalPoints: 25 } })
      .mockResolvedValueOnce({ arcadePoints: { totalPoints: 37 } });
    const older = PopupService.refreshData();
    await vi.waitFor(() =>
      expect(saveArcadeSeasonSnapshot).toHaveBeenCalledTimes(1),
    );
    const newer = PopupService.refreshData();
    await vi.waitFor(() =>
      expect(mockedDeps.fetchArcadeData).toHaveBeenCalledTimes(2),
    );
    expect(saveArcadeSeasonSnapshot).toHaveBeenCalledTimes(1);
    finishWrite?.();
    await Promise.all([older, newer]);
    expect(mockedDeps.updateAccountArcadeData).toHaveBeenCalledTimes(1);
    expect(mockedDeps.updateMainUI).toHaveBeenCalledTimes(1);
    expect(account.arcadeData?.arcadePoints?.totalPoints).toBe(37);
  });
});
