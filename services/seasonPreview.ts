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
      name: ["2026", "2027 · Season 1", "2027 · Season 2"][position],
      startsAt: "",
      endsAt: "",
      endsAtTimestamp: "",
      timezone: "UTC",
      visible: true,
      earningOpen: active,
      queryEnabled: position <= index,
      status: active ? "active" : position > index ? "scheduled" : "ended",
      rulesetStatus: position === 2 ? "pending" : "ready",
      tiers:
        position === 1
          ? [
              { points: 10, league: "Bronze" },
              { points: 25, league: "Silver" },
              { points: 40, league: "Gold" },
            ]
          : [],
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

  let selected = scenarios.includes(scenario) ? scenario : "2026";
  const controls = document.createElement("section");
  controls.id = "arcade-dev-season-preview";
  controls.style.cssText =
    "position:relative;z-index:10;padding:10px 12px;background:#0c182c;border-bottom:1px solid #344461;color:#d3e3fb;font:12px system-ui";
  const row = document.createElement("div");
  row.style.cssText =
    "display:flex;align-items:center;gap:9px;margin-bottom:8px";
  const badge = document.createElement("strong");
  badge.textContent = "DEV";
  badge.style.cssText = "color:#7dd3fc;font-size:11px;letter-spacing:1px";
  const history = document.createElement("input");
  history.type = "checkbox";
  history.checked = true;
  history.style.accentColor = "#a78bfa";
  const historyLabel = document.createElement("label");
  historyLabel.style.cssText =
    "display:flex;gap:5px;align-items:center;margin-left:auto;cursor:pointer";
  historyLabel.append(history, "History");
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  row.append(badge, status, historyLabel);
  const timeline = document.createElement("div");
  timeline.style.cssText =
    "display:grid;grid-template-columns:1fr .8fr 1.2fr .8fr 1.2fr 1fr;gap:3px";
  const choices = scenarios.map((value, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.scenario = value;
    button.textContent = [
      "2026",
      "Gap",
      "2027 S1",
      "Gap",
      "2027 S2",
      "Offline",
    ][index];
    button.title = value.startsWith("gap-") ? `After ${value.slice(4)}` : value;
    button.setAttribute("aria-label", button.title);
    button.style.cssText =
      "border-radius:7px;font:600 11px system-ui;padding:7px 0;cursor:pointer;white-space:nowrap";
    button.addEventListener("click", () => {
      selected = value;
      requestPreview();
    });
    timeline.append(button);
    return button;
  });
  controls.append(row, timeline);
  root.prepend(controls);
  root
    .querySelectorAll(
      "#arcade-facilitator-points, .settings-button, #account-switcher-btn, #copy-profile-url, #countdown-container, #milestones-section",
    )
    .forEach((element) => element.remove());

  const renderer = {
    ...PopupUIService,
    // Fixtures contain final totals. Avoid Firebase initialization and live account lookups.
    resolveScoreBonus: () =>
      Promise.resolve({ hasSeasonRules: false, facilitatorBonus: 0 }),
    getArcadeMilestones: () =>
      Promise.resolve([
        { points: 50, league: "Silver" },
        { points: 100, league: "Gold" },
        { points: 150, league: "Legend" },
      ]),
    updateMilestoneSection: () => Promise.resolve(),
    startFacilitatorCountdown: () => Promise.resolve(),
  };
  const buttons = root.querySelectorAll<HTMLButtonElement>(".refresh-button");

  /** @returns Resolves after applying the selected fixture to the actual popup DOM. */
  const renderScenario = async (): Promise<void> => {
    if (history.disabled) return;
    choices.forEach((button) => {
      const active = button.dataset.scenario === selected;
      button.setAttribute("aria-pressed", String(active));
      button.style.background = active ? "#6946cc" : "#1b2c46";
      button.style.color = active ? "#fff" : "#bfd0e8";
      button.disabled = true;
    });
    history.disabled = true;
    buttons.forEach((button) => {
      button.disabled = true;
    });
    try {
      const registry = previewRegistry(selected);
      const current = defaultSeason(registry);
      const season = registry.find((item) => item.id === current?.id);
      panel.hidden = true;
      label.textContent = "";
      const pool = document.getElementById("prize-pool-row");
      renderer.showErrorState();
      if (!season) {
        renderer.updateElementText("#arcade-points", "—");
        renderer.updateElementText("#total-points", "—");
        if (pool) pool.style.display = "none";
        renderer.updateElementText("#last-updated", "—");
        status.textContent = "Offline · Score unavailable";
        return;
      }
      const points = samplePoints[seasonIds.indexOf(season.id)];
      status.textContent = `${season.id} · ${season.earningOpen ? "Active" : "Ended"} · ${points} pts`;
      const data: ArcadeData = {
        season,
        userDetails: { userName: "Arcade DEV" },
        arcadePoints: { totalPoints: points },
        lastUpdated: new Date().toISOString(),
        badges: [],
      };
      await renderer.updateMainUI(data);
      if (pool) pool.style.display = "none";
      const latest = popupSeason(registry);
      if (
        latest &&
        (await popupHistoryEnabled(() => Promise.resolve(history.checked)))
      ) {
        label.textContent = `Automatic · ${latest.name}`;
        panel.hidden = false;
      }
    } finally {
      choices.forEach((button) => {
        button.disabled = false;
      });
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
  history.addEventListener("change", requestPreview);
  buttons.forEach((button) => button.addEventListener("click", requestPreview));
  await renderScenario();
}
