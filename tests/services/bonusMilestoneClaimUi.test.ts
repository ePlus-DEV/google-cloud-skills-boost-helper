import { act } from "react";
import { describe, expect, it, vi } from "vitest";

const serviceMocks = vi.hoisted(() => ({
  getBonusMilestoneControlState: vi.fn(),
  setActiveBonusMilestoneCompleted: vi.fn(),
  watchBonusMilestoneControlState: vi.fn(),
}));

const browserMessages = vi.hoisted(() => ({
  bonusMilestoneClaim: "Claim +10",
  bonusMilestoneClaimTooltip:
    "Bonus Milestone: confirm completion to add +10 points.",
  bonusMilestoneConfirmTitle: "Confirm Bonus Milestone",
  bonusMilestoneConfirmMessage:
    "This bonus is self-reported. Confirm only after you have completed the Bonus Milestone.",
  bonusMilestoneConfirmCheckbox:
    "I confirm that I completed the Bonus Milestone.",
  bonusMilestoneConfirmButton: "Confirm +10",
  bonusMilestoneConfirmedTitle: "Bonus Milestone confirmed",
  bonusMilestoneConfirmedMessage: "+10 points are currently applied.",
  bonusMilestoneUndo: "Undo confirmation",
  bonusMilestoneAppliedTooltip:
    "Bonus Milestone confirmed: +10 points applied.",
  bonusMilestoneDisclaimer:
    "Self-reported only. This confirmation is shown by the extension and does not mean Google Cloud Skills Boost / Arcade has verified or awarded these points.",
  bonusMilestoneOfficialPage: "Open official Bonus Milestone page",
  bonusMilestoneUpdating: "Updating…",
  bonusMilestoneError:
    "Could not update the Bonus Milestone. Please try again.",
  cancelButton: "Cancel",
}));

vi.mock("wxt/browser", () => ({
  browser: {
    i18n: {
      getMessage: (key: keyof typeof browserMessages) =>
        browserMessages[key] || "",
    },
  },
}));

vi.mock("../../services/bonusMilestoneService", () => ({
  getBonusMilestoneControlState: serviceMocks.getBonusMilestoneControlState,
  setActiveBonusMilestoneCompleted:
    serviceMocks.setActiveBonusMilestoneCompleted,
  watchBonusMilestoneControlState: serviceMocks.watchBonusMilestoneControlState,
}));

import { mountBonusMilestoneControl } from "../../components/BonusMilestoneControl";

describe("Bonus Milestone claim UI", () => {
  it("keeps +10 isolated, links the official task, and removes it after Undo", async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;

    const profileUrl =
      "https://www.skills.google/public_profiles/11111111-1111-4111-8111-111111111111";
    let notifyAccountChange: (() => void) | undefined;

    serviceMocks.getBonusMilestoneControlState.mockResolvedValue({
      completed: false,
      enabled: true,
      participating: true,
      // Deliberately different from 10: claim copy must still stay +10.
      points: 35,
      appliedPoints: 0,
      milestoneBonusPoints: 25,
      bonusIncludedInTotal: false,
      profileUrl,
    });
    serviceMocks.watchBonusMilestoneControlState.mockImplementation(
      (listener: () => void) => {
        notifyAccountChange = listener;
        return () => undefined;
      },
    );

    document.body.innerHTML = `
      <span id="arcade-points">118</span>
      <div id="arcade-facilitator-points">+0</div>
    `;

    await act(async () => {
      mountBonusMilestoneControl();
      await Promise.resolve();
      await Promise.resolve();
    });

    const host = document.getElementById("arcade-facilitator-points");
    const claimButton = host?.querySelector<HTMLButtonElement>("button");
    const claimTooltip = host?.querySelector<HTMLElement>('[role="tooltip"]');

    expect(claimButton?.textContent).toBe("Claim +10");
    expect(claimButton?.textContent).not.toContain("+25");
    expect(claimButton?.textContent).not.toContain("+35");
    expect(claimButton?.disabled).toBe(false);
    expect(claimButton?.className).toContain("cursor-pointer");
    expect(claimButton?.className).toContain("peer");
    expect(claimButton?.getAttribute("title")).toBeNull();
    expect(claimButton?.getAttribute("aria-describedby")).toBe(
      "bonus-milestone-claim-tooltip",
    );
    expect(claimTooltip?.className).toContain("badge-name-tooltip");
    expect(claimTooltip?.className).toContain("peer-hover:opacity-100");
    expect(claimTooltip?.className).toContain("top-full");
    expect(claimTooltip?.className).not.toContain("bottom-full");
    expect(claimTooltip?.textContent).toBe(
      browserMessages.bonusMilestoneClaimTooltip,
    );

    await act(async () => {
      claimButton?.click();
      await Promise.resolve();
    });

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain("Confirm +10");
    expect(dialog?.textContent).not.toContain("Confirm +35");
    expect(dialog?.textContent).toContain("Self-reported only.");
    expect(dialog?.textContent).toContain(
      "does not mean Google Cloud Skills Boost / Arcade has verified or awarded these points",
    );

    const officialLink = dialog?.querySelector<HTMLAnchorElement>(
      'a[href="https://rsvp.withgoogle.com/events/arcade-facilitator/bonus-milestone"]',
    );
    expect(officialLink).not.toBeNull();
    expect(officialLink?.textContent).toContain(
      "Open official Bonus Milestone page",
    );
    expect(officialLink?.target).toBe("_blank");
    expect(officialLink?.rel).toContain("noopener");
    expect(officialLink?.rel).toContain("noreferrer");

    // Simulate the refreshed Hub state after a successful confirmation.
    serviceMocks.getBonusMilestoneControlState.mockResolvedValue({
      completed: true,
      enabled: true,
      participating: true,
      points: 35,
      appliedPoints: 10,
      milestoneBonusPoints: 25,
      bonusIncludedInTotal: false,
      profileUrl,
    });

    await act(async () => {
      notifyAccountChange?.();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(claimButton?.textContent).toBe("✓ +10");
    expect(claimButton?.textContent).not.toContain("+35");
    expect(
      host?.querySelector<HTMLElement>('[role="tooltip"]')?.textContent,
    ).toBe(browserMessages.bonusMilestoneAppliedTooltip);
    // The chip cannot mutate the API-owned score independently of avatar/tier.
    expect(document.getElementById("arcade-points")?.textContent).toBe("118");

    // Return a stale appliedPoints value on purpose: completed=false must be
    // authoritative, without ever modifying the API-owned total.
    serviceMocks.setActiveBonusMilestoneCompleted.mockResolvedValue({
      completed: false,
      enabled: true,
      participating: true,
      points: 35,
      appliedPoints: 10,
      milestoneBonusPoints: 25,
      bonusIncludedInTotal: false,
      profileUrl,
    });

    const removeButton = [
      ...document.querySelectorAll<HTMLButtonElement>("button"),
    ].find((button) => button.textContent?.includes("Undo confirmation"));
    expect(removeButton).toBeDefined();

    await act(async () => {
      removeButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(serviceMocks.setActiveBonusMilestoneCompleted).toHaveBeenCalledWith(
      false,
    );
    expect(claimButton?.textContent).toBe("Claim +10");
    expect(document.getElementById("arcade-points")?.textContent).toBe("118");
  });

  it("does not turn an API-confirmed 130 point snapshot into 140", async () => {
    const profileUrl =
      "https://www.skills.google/public_profiles/11111111-1111-4111-8111-111111111111";
    serviceMocks.getBonusMilestoneControlState.mockResolvedValue({
      completed: true,
      enabled: true,
      participating: true,
      points: 10,
      appliedPoints: 10,
      milestoneBonusPoints: 0,
      bonusIncludedInTotal: true,
      profileUrl,
    });
    serviceMocks.watchBonusMilestoneControlState.mockImplementation(
      () => () => undefined,
    );
    document.body.innerHTML = `
      <span id="arcade-points">130</span>
      <span id="avatar-score-badge">130</span>
      <div id="arcade-facilitator-points"></div>
    `;
    await act(async () => {
      mountBonusMilestoneControl();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(document.getElementById("arcade-points")?.textContent).toBe("130");
    expect(document.getElementById("avatar-score-badge")?.textContent).toBe(
      "130",
    );
    expect(
      document.getElementById("arcade-facilitator-points")?.textContent,
    ).toContain("✓ +10");
  });

  it("shows an error and keeps Claim +10 when persistence does not succeed", async () => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;

    const unpersistedState = {
      completed: false,
      enabled: true,
      participating: true,
      points: 10,
      appliedPoints: 0,
      milestoneBonusPoints: 0,
      bonusIncludedInTotal: false,
      profileUrl:
        "https://www.skills.google/public_profiles/11111111-1111-4111-8111-111111111111",
    };

    serviceMocks.getBonusMilestoneControlState.mockResolvedValue(
      unpersistedState,
    );
    serviceMocks.setActiveBonusMilestoneCompleted.mockResolvedValue(
      unpersistedState,
    );
    serviceMocks.watchBonusMilestoneControlState.mockImplementation(
      () => () => undefined,
    );

    document.body.innerHTML = `
      <span id="arcade-points">100</span>
      <div id="arcade-facilitator-points">+0</div>
    `;

    await act(async () => {
      mountBonusMilestoneControl();
      await Promise.resolve();
      await Promise.resolve();
    });

    const host = document.getElementById("arcade-facilitator-points");
    const claimButton = host?.querySelector<HTMLButtonElement>("button");
    expect(claimButton?.textContent).toBe("Claim +10");

    await act(async () => {
      claimButton?.click();
      await Promise.resolve();
    });

    const dialog = document.querySelector('[role="dialog"]');
    const checkbox = dialog?.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    );
    const confirmButton = [
      ...(dialog?.querySelectorAll<HTMLButtonElement>("button") ?? []),
    ].find((button) => button.textContent?.includes("Confirm +10"));

    expect(checkbox).not.toBeNull();
    expect(confirmButton).toBeDefined();

    await act(async () => {
      checkbox?.click();
      await Promise.resolve();
    });

    await act(async () => {
      confirmButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(serviceMocks.setActiveBonusMilestoneCompleted).toHaveBeenCalledWith(
      true,
    );
    expect(claimButton?.textContent).toBe("Claim +10");
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
      browserMessages.bonusMilestoneError,
    );
  });
});
