import { mountBonusMilestoneControl } from "../../components/BonusMilestoneControl";

/** Mount the Bonus Milestone React control after the popup DOM is available. */
function initializeBonusMilestoneControl(): void {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBonusMilestoneControl, {
      once: true,
    });
    return;
  }

  mountBonusMilestoneControl();
}

// The independent React control can read and mutate real account bonuses.
if (!(import.meta.env.DEV &&
      import.meta.env.MODE === "development" &&
      import.meta.env.WXT_ARCADE_SEASON_MOCK === "true")) {
  initializeBonusMilestoneControl();
}
