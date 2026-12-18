import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const optionMocks = vi.hoisted(() => ({
  updateAccount: vi.fn(() => Promise.resolve(true)),
  getAllAccounts: vi.fn(() => Promise.resolve([])),
  getActiveAccount: vi.fn(() => Promise.resolve(null)),
  refreshBadgeForActiveAccount: vi.fn(() => Promise.resolve()),
}));

vi.mock("../../services/accountService", () => ({
  default: {
    updateAccount: optionMocks.updateAccount,
    getAllAccounts: optionMocks.getAllAccounts,
    getActiveAccount: optionMocks.getActiveAccount,
    extractUserDetails: vi.fn((arcadeData) => arcadeData?.userDetails || null),
  },
}));

vi.mock("../../services/storageService", () => ({
  default: {
    refreshBadgeForActiveAccount: optionMocks.refreshBadgeForActiveAccount,
  },
}));

vi.mock("../../services/arcadeApiService", () => ({
  default: {
    fetchArcadeData: vi.fn(),
    isValidProfileUrl: vi.fn(() => true),
  },
}));

vi.mock("../../services/popupUIService", () => ({
  default: {},
}));

vi.mock("../../services/markdownService", () => ({
  default: {},
}));

vi.mock("../../services/tourService", () => ({
  default: {},
}));

vi.mock("../../services/exportService", () => ({
  default: {},
}));

import OptionsService from "../../services/optionsService";

describe("OptionsService account management fixes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = "";
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
    vi.spyOn(browser.i18n, "getUILanguage").mockReturnValue("en");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("saves edited nickname when #edit-account-facilitator-toggle is absent from the DOM", async () => {
    document.body.innerHTML = `
      <div id="edit-account-modal" data-account-id="acc1">
        <input id="edit-account-nickname-input" value="  Work Profile  " />
      </div>
      <div id="accounts-list"></div>
    `;

    await OptionsService.handleEditAccount();

    expect(optionMocks.updateAccount).toHaveBeenCalledWith("acc1", {
      nickname: "Work Profile",
    });
    expect(optionMocks.refreshBadgeForActiveAccount).toHaveBeenCalledTimes(1);
  });

  it("escapes HTML and rejects unsafe avatar URLs in createAccountCard", () => {
    const card = OptionsService.createAccountCard(
      {
        id: 'acc"1',
        name: "<script>alert(1)</script>",
        nickname: '<img src=x onerror="alert(2)">',
        profileUrl: "https://www.skills.google/public_profiles/abc",
        createdAt: "2026-01-01T00:00:00.000Z",
        lastUsed: "2026-01-01T00:00:00.000Z",
        facilitatorProgram: true,
        arcadeData: {
          userDetails: { profileImage: ["javascript", "alert(3)"].join(":") },
          arcadePoints: { totalPoints: 25 },
        },
      },
      true,
    );

    expect(card.querySelectorAll("script")).toHaveLength(0);
    expect(card.querySelectorAll("img")).toHaveLength(0);
    expect(card.querySelector("h4")?.textContent).toBe(
      "<script>alert(1)</script>",
    );
  });

  it("increments data-error-seq on repeated showProfileError calls while error banner is already visible", () => {
    document.body.innerHTML = `
      <div id="loading-profile"></div>
      <div id="error-profile">
        <div id="error-title"></div>
        <div id="profile-error-message"></div>
      </div>
    `;

    OptionsService.showProfileError("Already exists");
    const firstSeq = document.getElementById("error-profile")?.dataset.errorSeq;
    OptionsService.showProfileError("Already exists");
    const secondSeq =
      document.getElementById("error-profile")?.dataset.errorSeq;

    expect(firstSeq).toBe("1");
    expect(secondSeq).toBe("2");
  });
});
