import type { ArcadeData, ArcadeSeasonMetadata } from "../types";
import {
  defaultSeason,
  popupHistoryEnabled,
  popupSeason,
} from "../utils/popupSeason";
import PopupUIService from "./popupUIService";

const scenarios = [
  "2026",
  "gap-2026",
  "2027-s1",
  "gap-2027-s1",
  "2027-s2",
  "offline",
];
const seasonIds = ["2026", "2027-s1", "2027-s2"];
const samplePoints = [120, 31, 0];

/**
 * Model Hub availability without changing the system clock or contacting Hub.
 * @param scenario - Selected development fixture.
 * @returns Mock registry with the last queryable season as default during gaps.
 */
export function previewRegistry(scenario: string) {
  const index = seasonIds.indexOf(scenario.replace(/^gap-/, ""));
  if (index < 0) return [];
  return seasonIds.map((id, position) => {
    const active = position === index && !scenario.startsWith("gap-");
    const season: ArcadeSeasonMetadata = {
      id,
      name: id,
      startsAt: "",
      endsAt: "",
      endsAtTimestamp: "",
      timezone: "UTC",
      visible: true,
      earningOpen: active,
      queryEnabled: position <= index,
      status: active ? "active" : position > index ? "scheduled" : "ended",
      rulesetStatus: position === 2 ? "pending" : "ready",
      tiers: position === 1 ? [{ points: 10, league: "S1 league" }] : [],
    };
    return { ...season, isDefault: position === index };
  });
}

/**
 * Run the popup renderer with isolated sample scores and no account persistence.
 * @param scenario - Starting scenario from the development environment.
 * @returns Resolves after the initial render.
 */
export async function mountSeasonPreview(scenario = "2026"): Promise<void> {
  const root = document.getElementById("popup-content");
  const panel = document.getElementById("popup-arcade-season-panel");
  const label = document.getElementById("popup-arcade-season-current");
  if (!root || !panel || !label) return;

  const controls = document.createElement("div");
  controls.style.cssText =
    "position:relative;z-index:10;background:#201542;color:#fff;padding:10px;font:13px system-ui";
  controls.append("DEV · ");
  const selector = document.createElement("select");
  selector.setAttribute("aria-label", "DEV · Arcade season");
  selector.style.cssText =
    "background:#39266c;color:white;border:1px solid #a78bfa;border-radius:6px;padding:4px";
  for (const name of scenarios) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    selector.append(option);
  }
  selector.value = scenarios.includes(scenario) ? scenario : "2026";
  const history = document.createElement("input");
  history.type = "checkbox";
  history.checked = true;
  const historyLabel = document.createElement("label");
  historyLabel.append("  ", history, " History");
  const status = document.createElement("div");
  status.setAttribute("role", "status");
  status.style.marginTop = "6px";
  controls.id = "arcade-dev-season-preview";
  controls.append(selector, historyLabel, status);
  root.prepend(controls);
  root
    .querySelectorAll(
      "#account-switcher-btn, #copy-profile-url, #countdown-container, #milestones-section",
    )
    .forEach((element) => element.remove());
  panel.querySelector("a")?.removeAttribute("href");

  const renderer = {
    ...PopupUIService,
    // Fixtures contain final totals. Avoid Firebase initialization and live account lookups.
    resolveScoreBonus: () =>
      Promise.resolve({ hasSeasonRules: false, facilitatorBonus: 0 }),
    getArcadeMilestones: () =>
      Promise.resolve([{ points: 50, league: "2026 league" }]),
    updateMilestoneSection: () => Promise.resolve(),
    startFacilitatorCountdown: () => Promise.resolve(),
  };
  const buttons = root.querySelectorAll<HTMLButtonElement>(".refresh-button");

  /** @returns Resolves after applying the selected fixture to the actual popup DOM. */
  const renderScenario = async (): Promise<void> => {
    if (selector.disabled) return;
    selector.disabled = true;
    history.disabled = true;
    buttons.forEach((button) => {
      button.disabled = true;
    });
    try {
      const registry = previewRegistry(selector.value);
      const current = defaultSeason(registry);
      const season = registry.find((item) => item.id === current?.id);
      panel.hidden = true;
      label.textContent = "";
      renderer.showErrorState();
      if (!season) {
        status.textContent = "Offline · Hub unavailable · no verified score";
        return;
      }
      const points = samplePoints[seasonIds.indexOf(season.id)];
      status.textContent = `${season.id} · ${season.status} · expected ${points} pts`;
      const data: ArcadeData = {
        season,
        userDetails: { userName: "Arcade DEV" },
        arcadePoints: { totalPoints: points },
        lastUpdated: new Date().toISOString(),
        badges: [],
      };
      await renderer.updateMainUI(data);
      const latest = popupSeason(registry);
      if (
        latest &&
        (await popupHistoryEnabled(() => Promise.resolve(history.checked)))
      ) {
        label.textContent = `Automatic · ${latest.name}`;
        panel.hidden = false;
      }
    } finally {
      selector.disabled = false;
      history.disabled = false;
      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  };

  /** Repaint after a scenario, simulated history flag or refresh action changes. */
  function requestPreview(): void {
    renderScenario().catch((error) => {
      status.textContent = "DEV · Render failed";
      console.error("Season preview failed", error);
    });
  }
  selector.addEventListener("change", requestPreview);
  history.addEventListener("change", requestPreview);
  buttons.forEach((button) => button.addEventListener("click", requestPreview));
  await renderScenario();
}
