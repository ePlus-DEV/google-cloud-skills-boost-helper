import { describe, it, expect, vi, beforeEach } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import StorageService from "../../services/storageService";

vi.mock("../../services/accountService", () => ({
  default: {
    getActiveAccount: vi.fn(),
    getSettings: vi.fn(),
    updateSettings: vi.fn(),
    updateAccount: vi.fn(),
    updateAccountArcadeData: vi.fn(),
    migrateExistingData: vi.fn(),
    normalizeAccountsAndDeduplicate: vi.fn(),
  },
}));

vi.mock("../../services/runtimeMessage", () => ({
  default: vi.fn().mockRejectedValue(new Error("no runtime")),
}));

import sendRuntimeMessage from "../../services/runtimeMessage";
import AccountService from "../../services/accountService";

beforeEach(() => {
  fakeBrowser.reset();
  vi.clearAllMocks();
});

// ─── saveArcadeData with active account ──────────────────────────────────────

describe("StorageService.saveArcadeData - active account path", () => {
  it("calls updateAccountArcadeData with computed total", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/abc",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      facilitatorProgram: false,
    });
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await StorageService.saveArcadeData({ totalArcadePoints: 200 });

    expect(AccountService.updateAccountArcadeData).toHaveBeenCalledWith(
      "acc1",
      expect.objectContaining({ totalArcadePoints: 200 }),
    );
  });

  it("includes facilitator bonus when facilitatorProgram is true", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/abc",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      facilitatorProgram: true,
    });
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await StorageService.saveArcadeData({
      totalArcadePoints: 100,
      faciCounts: { completedFaciCount: 2, completedFaciSkillCount: 1 },
    });

    expect(AccountService.updateAccountArcadeData).toHaveBeenCalledWith(
      "acc1",
      expect.objectContaining({ totalArcadePoints: expect.any(Number) }),
    );
  });

  it("preserves the API's 130 points instead of persisting a doubled +10", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/abc",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      facilitatorProgram: true,
    });
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await StorageService.saveArcadeData({
      arcadePoints: { totalPoints: 130 },
      totalArcadePoints: 130,
      faciCounts: { bonusMilestonePoints: 10 },
      facilitator: { bonusIncludedInTotal: true, bonusMilestonePoints: 10 },
    });

    expect(AccountService.updateAccountArcadeData).toHaveBeenCalledWith(
      "acc1",
      expect.objectContaining({
        totalArcadePoints: 130,
        arcadePoints: expect.objectContaining({ totalPoints: 130 }),
      }),
    );
  });

  it("saves to legacy storage with facilitator bonus when no active account", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue(null);
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await StorageService.saveArcadeData({
      totalArcadePoints: 50,
      faciCounts: { completedFaciCount: 1, completedFaciSkillCount: 0 },
    });

    const stored = await fakeBrowser.storage.local.get("arcadeData");
    expect((stored.arcadeData as any).totalArcadePoints).toBe(50);
  });
});

// ─── initializeProfileUrl ─────────────────────────────────────────────────────

describe("StorageService.initializeProfileUrl", () => {
  it("returns stored URL when available", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/stored",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
    });

    const result = await StorageService.initializeProfileUrl();
    expect(result).toContain("stored");
  });

  it("falls back to input element value when no stored URL", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue(null);

    const input = document.createElement("input");
    input.value = "https://www.skills.google/public_profiles/from-input";

    const result = await StorageService.initializeProfileUrl(input);
    expect(result).toContain("from-input");
  });

  it("returns empty string when no URL and no input", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue(null);

    const result = await StorageService.initializeProfileUrl();
    expect(result).toBe("");
  });
});

// ─── initializeMigration ──────────────────────────────────────────────────────

describe("StorageService.initializeMigration", () => {
  it("calls migrateExistingData and normalizeAccountsAndDeduplicate", async () => {
    await StorageService.initializeMigration();

    expect(AccountService.migrateExistingData).toHaveBeenCalledOnce();
    expect(
      AccountService.normalizeAccountsAndDeduplicate,
    ).toHaveBeenCalledOnce();
  });

  it("does not throw when normalizeAccountsAndDeduplicate fails", async () => {
    vi.mocked(
      AccountService.normalizeAccountsAndDeduplicate,
    ).mockRejectedValueOnce(new Error("normalize failed"));

    await expect(StorageService.initializeMigration()).resolves.not.toThrow();
  });
});

// ─── refreshBadgeForActiveAccount ────────────────────────────────────────────

describe("StorageService.refreshBadgeForActiveAccount", () => {
  it("does not throw when no active account", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue(null);
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await expect(
      StorageService.refreshBadgeForActiveAccount(),
    ).resolves.not.toThrow();
  });

  it("does not throw when active account has arcade data", async () => {
    vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/abc",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      facilitatorProgram: true,
      arcadeData: { totalArcadePoints: 100 },
    });
    vi.mocked(AccountService.getSettings).mockResolvedValue({
      enableSearchFeature: true,
      showBadge: false,
    });

    await expect(
      StorageService.refreshBadgeForActiveAccount(),
    ).resolves.not.toThrow();
  });

  it("does not throw when getActiveAccount throws", async () => {
    vi.mocked(AccountService.getActiveAccount).mockRejectedValueOnce(
      new Error("fail"),
    );

    await expect(
      StorageService.refreshBadgeForActiveAccount(),
    ).resolves.not.toThrow();
  });
});

// ─── isBadgeDisplayEnabled - fallback paths ───────────────────────────────────

describe("StorageService.isBadgeDisplayEnabled - extended", () => {
  it("defaults to false when getSettings throws", async () => {
    vi.mocked(AccountService.getSettings).mockRejectedValueOnce(
      new Error("fail"),
    );

    const result = await StorageService.isBadgeDisplayEnabled();
    expect(result).toBe(false);
  });
});

// ─── saveBadgeDisplayEnabled - fallback path ──────────────────────────────────

describe("StorageService.saveBadgeDisplayEnabled - fallback", () => {
  it("falls back to legacy storage when updateSettings throws", async () => {
    vi.mocked(AccountService.updateSettings).mockRejectedValueOnce(
      new Error("fail"),
    );

    await expect(
      StorageService.saveBadgeDisplayEnabled(true),
    ).resolves.not.toThrow();
  });
});

// ─── saveSearchFeatureEnabled - fallback path ─────────────────────────────────

describe("StorageService.saveSearchFeatureEnabled - fallback", () => {
  it("falls back to legacy storage when updateSettings throws", async () => {
    vi.mocked(AccountService.updateSettings).mockRejectedValueOnce(
      new Error("fail"),
    );

    await StorageService.saveSearchFeatureEnabled(true);
    const stored = await fakeBrowser.storage.local.get("enableSearchFeature");
    expect(stored.enableSearchFeature).toBe(true);
  });
});

// ─── badge fallback and formatting regressions ────────────────────────────────

describe("StorageService badge fallback and formatting", () => {
  it("falls back to direct browser.action when sendRuntimeMessage returns null", async () => {
    const runtimeMessageModule = await import("../../services/runtimeMessage");
    vi.mocked(runtimeMessageModule.default).mockResolvedValueOnce(null);

    const setBadgeText = vi.fn();
    const setBadgeBackgroundColor = vi.fn();
    vi.stubGlobal("browser", {
      action: { setBadgeText, setBadgeBackgroundColor },
    });

    vi.mocked(AccountService.getActiveAccount).mockResolvedValueOnce({
      id: "acc1",
      name: "Test",
      profileUrl: "https://www.skills.google/public_profiles/abc",
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      facilitatorProgram: false,
      arcadeData: { totalArcadePoints: 10500 },
    });
    vi.mocked(AccountService.getSettings).mockResolvedValueOnce({
      enableSearchFeature: true,
      showBadge: true,
    });

    await StorageService.refreshBadgeForActiveAccount();

    expect(setBadgeText).toHaveBeenCalledWith({ text: "10k" });
    expect(setBadgeBackgroundColor).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("clears badge via browser.action when no active or legacy data and runtime returns null", async () => {
    const runtimeMessageModule = await import("../../services/runtimeMessage");
    vi.mocked(runtimeMessageModule.default).mockResolvedValueOnce(null);

    const setBadgeText = vi.fn();
    vi.stubGlobal("browser", {
      action: { setBadgeText },
    });

    vi.mocked(AccountService.getActiveAccount).mockResolvedValueOnce(null);

    await StorageService.refreshBadgeForActiveAccount();

    expect(setBadgeText).toHaveBeenCalledWith({ text: "" });
    vi.unstubAllGlobals();
  });

  it("falls back to legacy arcadeData when refreshing badge without active account", async () => {
    const runtimeMessageModule = await import("../../services/runtimeMessage");
    vi.mocked(runtimeMessageModule.default).mockResolvedValueOnce(null);

    const setBadgeText = vi.fn();
    vi.stubGlobal("browser", {
      action: { setBadgeText },
    });

    vi.mocked(AccountService.getActiveAccount).mockResolvedValueOnce(null);
    vi.mocked(AccountService.getSettings).mockResolvedValueOnce({
      enableSearchFeature: true,
      showBadge: true,
    });
    await fakeBrowser.storage.local.set({
      arcadeData: { totalArcadePoints: 1_500_000 },
    });

    await StorageService.refreshBadgeForActiveAccount();

    expect(setBadgeText).toHaveBeenCalledWith({ text: "1M+" });
    vi.unstubAllGlobals();
  });
});

it("keeps split season zero on save and toolbar refresh despite a legacy total and bonus", async () => {
  const arcadeData = {
    season: {
      id: "2027-s2",
      name: "S2",
      startsAt: "",
      endsAt: "",
      endsAtTimestamp: "",
      timezone: "UTC",
      status: "active" as const,
      earningOpen: true,
      queryEnabled: true,
      visible: true,
      rulesetStatus: "pending",
      tiers: [],
    },
    arcadePoints: { totalPoints: 0 },
    totalArcadePoints: 120,
    faciCounts: { bonusMilestonePoints: 10 },
  };
  vi.mocked(AccountService.getActiveAccount).mockResolvedValue({
    id: "new",
    name: "Test",
    profileUrl: "https://www.skills.google/public_profiles/new",
    createdAt: "2026-01-01",
    lastUsed: "2026-12-20",
    facilitatorProgram: true,
    arcadeData,
  });
  vi.mocked(AccountService.getSettings).mockResolvedValue({
    enableSearchFeature: true,
    showBadge: true,
  });
  await StorageService.saveArcadeData(arcadeData);
  await StorageService.refreshBadgeForActiveAccount();
  expect(sendRuntimeMessage).toHaveBeenCalledTimes(2);
  expect(sendRuntimeMessage).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ type: "setBadge", text: "0" }),
  );
  expect(sendRuntimeMessage).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ type: "setBadge", text: "0" }),
  );
});
