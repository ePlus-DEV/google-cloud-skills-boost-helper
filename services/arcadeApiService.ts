import axios from "axios";
import type { ArcadeData } from "../types";
import {
  FACILITATOR_MILESTONE_POINTS,
  FACILITATOR_MILESTONE_REQUIREMENTS,
  calculateSeasonSkillPoints,
  resetFacilitatorRulesToFallback,
  syncFacilitatorRulesFromApi,
} from "./facilitatorService";
import { canonicalizeProfileUrl, extractProfileId } from "../utils/profileUrl";
import { buildArcadeSignatureHeaders } from "../utils/arcadeRequestSignature";
import { getBonusMilestoneRequestContext } from "./bonusMilestoneService";
import { matchesRequestedArcadeSeason } from "../utils/arcadeSeason";

const FACILITATOR_BONUS_LABEL_KEYS: Record<string, string> = {
  1: "milestone1Bonus",
  2: "milestone2Bonus",
  3: "milestone3Bonus",
  ultimate: "milestoneUltimateBonus",
};

const ARCADE_API_TIMEOUT_MS = 15_000;

let facilitatorLabelObserver: MutationObserver | null = null;

/**
 * Resolve the signed Arcade v3 endpoint from the existing
 * WXT_ARCADE_POINT_URL setting without introducing another endpoint env name.
 */
function getArcadeEndpoint(): string {
  const configured = String(import.meta.env.WXT_ARCADE_POINT_URL || "").trim();
  if (!configured) return "";

  if (/\/api\/v3\/arcade\/?$/i.test(configured)) {
    return configured.replace(/\/$/u, "");
  }

  const v3 = configured.replace(/\/api\/arcade\/?$/i, "/api/v3/arcade");
  return v3 !== configured ? v3 : "";
}

/** Format a bonus value without unnecessary trailing decimals. */
function formatBonusPoints(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** Replace only the numeric bonus prefix while preserving localized text. */
function replaceBonusValue(text: string, points: number): string {
  const formatted = `+${formatBonusPoints(points)}`;
  const pattern = /\+\s*-?\d+(?:[.,]\d+)?/u;

  return pattern.test(text)
    ? text.replace(pattern, formatted)
    : `${formatted} Bonus Points`;
}

/** Convert optional values to a safe non-negative badge count. */
function normalizeBadgeCount(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.trunc(parsed) : 0;
}

/** Return a label directly from the extension locale data. */
function getLocalizedLabel(key: string): string {
  try {
    return browser.i18n.getMessage(key as never) || "";
  } catch (_) {
    return "";
  }
}

/**
 * Hide requirements that are not part of the active ruleset without modifying
 * the current count rendered by PopupUIService. The popup owns count rendering;
 * this synchronizer only controls which requirement rows are active.
 */
function syncRequirementRow(selector: string, required: number): void {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) return;

  const row = element.parentElement;
  const normalizedRequired = normalizeBadgeCount(required);
  row?.classList.toggle("hidden", normalizedRequired === 0);
}

/** Read the current badge count rendered by PopupUIService (for example 7/10). */
function readDisplayedCount(selector: string): number | null {
  const text = document.querySelector<HTMLElement>(selector)?.textContent ?? "";
  const match = /^\s*(\d+)\s*\//u.exec(text);
  if (!match) return null;

  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Add or update one compact metadata row inside a milestone card. This keeps the
 * extension's existing 2-column layout while exposing the same scoring details
 * as the web tracker.
 */
function upsertMilestoneMetadataRow(
  details: HTMLElement,
  rowClass: string,
  label: string,
  value: string,
): void {
  let row = details.querySelector<HTMLElement>(`.${rowClass}`);
  if (!row) {
    row = document.createElement("div");
    row.className = `flex justify-between ${rowClass}`;

    const labelElement = document.createElement("span");
    labelElement.className = "text-white/60 facilitator-meta-label";
    row.append(labelElement);

    const valueElement = document.createElement("span");
    valueElement.className = "text-white facilitator-meta-value";
    row.append(valueElement);

    details.append(row);
  }

  const labelElement = row.querySelector<HTMLElement>(
    ".facilitator-meta-label",
  );
  const valueElement = row.querySelector<HTMLElement>(
    ".facilitator-meta-value",
  );

  if (labelElement && labelElement.textContent !== label) {
    labelElement.textContent = label;
  }
  if (valueElement && valueElement.textContent !== value) {
    valueElement.textContent = value;
  }
}

/**
 * Mirror the web tracker's per-milestone scoring rows: regular Arcade points
 * required by the milestone and the Facilitator bonus attached to that level.
 */
function syncMilestoneMetadata(
  milestone: string,
  requirements: {
    games: number;
    skills: number;
    basePoints?: number;
    scoringRules?: NonNullable<ArcadeData["season"]>["scoringRules"];
  },
): void {
  const details = document.querySelector<HTMLElement>(
    `.milestone-card[data-milestone="${milestone}"] .milestone-details`,
  );
  if (!details) return;

  const configuredBasePoints = Number(requirements.basePoints);
  const regularPoints =
    Number.isFinite(configuredBasePoints) && configuredBasePoints >= 0
      ? configuredBasePoints
      : normalizeBadgeCount(requirements.games) +
        calculateSeasonSkillPoints(
          normalizeBadgeCount(requirements.skills),
          requirements.scoringRules,
        );
  const bonusPoints = Number(FACILITATOR_MILESTONE_POINTS[milestone] ?? 0);
  const safeBonusPoints =
    Number.isFinite(bonusPoints) && bonusPoints >= 0 ? bonusPoints : 0;

  upsertMilestoneMetadataRow(
    details,
    `milestone-${milestone}-regular-points-row`,
    getLocalizedLabel("arcadePointsTitle"),
    formatBonusPoints(regularPoints),
  );
  upsertMilestoneMetadataRow(
    details,
    `milestone-${milestone}-facilitator-bonus-row`,
    getLocalizedLabel("facilitatorBonus"),
    `+${formatBonusPoints(safeBonusPoints)}`,
  );
}

/**
 * Match the facilitator progress formula used by arcade.eplus.dev: completed
 * badges across active requirements divided by the total badge requirement.
 */
function syncMilestoneProgress(
  milestone: string,
  requirements: {
    games: number;
    trivia: number;
    skills: number;
    labfree: number;
    basePoints?: number;
    scoringRules?: NonNullable<ArcadeData["season"]>["scoringRules"];
  },
): void {
  const requirementEntries = [
    {
      label: "Games",
      selector: `.milestone-${milestone}-games`,
      required: normalizeBadgeCount(requirements.games),
    },
    {
      label: "Trivia",
      selector: `.milestone-${milestone}-trivia`,
      required: normalizeBadgeCount(requirements.trivia),
    },
    {
      label: "Skills",
      selector: `.milestone-${milestone}-skills`,
      required: normalizeBadgeCount(requirements.skills),
    },
    {
      label: "Lab-free",
      selector: `.milestone-${milestone}-labfree`,
      required: normalizeBadgeCount(requirements.labfree),
    },
  ].filter((entry) => entry.required > 0);

  if (requirementEntries.length === 0) return;

  let completed = 0;
  let total = 0;
  const details: string[] = [];

  for (const entry of requirementEntries) {
    const current = readDisplayedCount(entry.selector);
    if (current === null) return;

    const cappedCurrent = Math.min(current, entry.required);
    completed += cappedCurrent;
    total += entry.required;
    details.push(`${entry.label}: ${cappedCurrent}/${entry.required}`);
  }

  if (total <= 0) return;

  const percent = Math.floor(
    Math.min(100, Math.max(0, (completed / total) * 100)),
  );
  const progressElement = document.querySelector<HTMLElement>(
    `.milestone-${milestone}-progress`,
  );
  if (!progressElement) return;

  const nextText = `${percent}% · ${completed}/${total}`;
  if (progressElement.textContent !== nextText) {
    progressElement.textContent = nextText;
  }

  progressElement.dataset.completedBadges = String(completed);
  progressElement.dataset.totalBadges = String(total);
  progressElement.setAttribute(
    "title",
    `Progress: ${percent}% (${completed}/${total} badges completed)\n\n${details.join("\n")}`,
  );

  syncMilestoneMetadata(milestone, requirements);
}

/**
 * Keep milestone requirements synchronized with facilitator.milestones. Shared
 * rules are hydrated from the API, while current counts remain owned by the
 * popup so cached and freshly fetched data behave identically.
 */
function syncFacilitatorRequirementLabels(): void {
  if (typeof document === "undefined") return;

  for (const [milestone, requirements] of Object.entries(
    FACILITATOR_MILESTONE_REQUIREMENTS,
  )) {
    syncRequirementRow(`.milestone-${milestone}-games`, requirements.games);
    syncRequirementRow(`.milestone-${milestone}-trivia`, requirements.trivia);
    syncRequirementRow(`.milestone-${milestone}-skills`, requirements.skills);
    syncRequirementRow(`.milestone-${milestone}-labfree`, requirements.labfree);
    syncMilestoneProgress(milestone, requirements);
  }
}

/**
 * Keep Facilitator card labels synchronized with the active API rules.
 * The text after the numeric bonus value stays localized; only the number is replaced.
 */
function syncFacilitatorRuleLabels(): void {
  if (typeof document === "undefined") return;

  for (const [milestone, i18nKey] of Object.entries(
    FACILITATOR_BONUS_LABEL_KEYS,
  )) {
    const element = document.querySelector<HTMLElement>(
      `[data-i18n="${i18nKey}"]`,
    );
    if (!element) continue;

    const points = Number(FACILITATOR_MILESTONE_POINTS[milestone] ?? 0);
    const currentText = element.textContent?.trim() || "";
    const nextText = replaceBonusValue(currentText, points);

    if (currentText !== nextText) {
      element.textContent = nextText;
    }
  }

  const maximumNote = document.querySelector<HTMLElement>(
    '[data-i18n="maxPossibleNote"]',
  );
  if (maximumNote) {
    const maximumPoints = Math.max(
      0,
      ...Object.values(FACILITATOR_MILESTONE_POINTS).map((value) =>
        Number.isFinite(Number(value)) ? Number(value) : 0,
      ),
    );
    const currentText = maximumNote.textContent?.trim() || "";
    const nextText = /\d+(?:[.,]\d+)?/u.test(currentText)
      ? currentText.replace(
          /\d+(?:[.,]\d+)?/u,
          formatBonusPoints(maximumPoints),
        )
      : `Maximum possible: ${formatBonusPoints(maximumPoints)} points (highest milestone only)`;

    if (currentText !== nextText) {
      maximumNote.textContent = nextText;
    }
  }

  syncFacilitatorRequirementLabels();
}

/**
 * Re-apply dynamic rule values after localization or popup rendering mutates the
 * milestone text. Positive current counts are never overwritten here.
 */
function initializeFacilitatorRuleLabelSync(): void {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    facilitatorLabelObserver
  ) {
    return;
  }

  /** Start label synchronization and attach the DOM observer when available. */
  const start = (): void => {
    syncFacilitatorRuleLabels();
    if (!document.body || facilitatorLabelObserver) return;

    facilitatorLabelObserver = new MutationObserver(() => {
      syncFacilitatorRuleLabels();
    });
    facilitatorLabelObserver.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
}

initializeFacilitatorRuleLabelSync();

/** Service to handle signed Arcade v3 API operations. */
const ArcadeApiService = {
  /**
   * Fetch Arcade data exclusively through the signed v3 contract.
   * @param url - Public profile URL.
   * @param requestedSeason - Optional pinned season; omit to follow Hub defaults.
   * @param applyRules - Defer global rule changes when the caller must verify the season first.
   * @returns The matching score response, or null if the request fails.
   */
  async fetchArcadeData(
    url: string,
    requestedSeason?: string,
    applyRules = true,
  ): Promise<ArcadeData | null> {
    const endpoint = getArcadeEndpoint();
    if (!endpoint) return null;

    const canonical = canonicalizeProfileUrl(url) || url;
    const profileId = extractProfileId(url);
    const normalizedSeason =
      typeof requestedSeason === "string"
        ? requestedSeason.trim() || undefined
        : undefined;
    const facilitator = normalizedSeason
      ? await getBonusMilestoneRequestContext(canonical, normalizedSeason)
      : await getBonusMilestoneRequestContext(canonical);
    const payload = {
      url: canonical,
      profileId,
      ...(normalizedSeason ? { season: normalizedSeason } : {}),
      facilitator,
    };

    let response;
    try {
      const signatureHeaders = await buildArcadeSignatureHeaders(
        endpoint,
        payload,
      );
      response = await axios.post(endpoint, payload, {
        timeout: ARCADE_API_TIMEOUT_MS,
        headers: signatureHeaders,
      });
    } catch (error) {
      const details = axios.isAxiosError(error)
        ? `HTTP ${error.response?.status ?? "network"} (${error.code ?? "unknown"})`
        : error instanceof Error
          ? error.message
          : "Unknown request error";
      console.debug("[ArcadeApiService] Arcade v3 request failed:", details);
      return null;
    }

    if (
      response.status !== 200 ||
      !response.data ||
      typeof response.data !== "object" ||
      Array.isArray(response.data) ||
      response.data.success === false
    ) {
      return null;
    }

    const data: ArcadeData = {
      ...(response.data as ArcadeData),
      lastUpdated: new Date().toISOString(),
    };

    if (!matchesRequestedArcadeSeason(data, normalizedSeason)) return null;
    if (!applyRules) return data;

    try {
      if (
        !syncFacilitatorRulesFromApi(
          data.facilitator,
          data.season?.scoringRules,
        )
      ) {
        resetFacilitatorRulesToFallback();
      }
    } catch (error) {
      const details =
        error instanceof Error ? error.message : "Unknown sync error";
      console.debug(
        "[ArcadeApiService] Facilitator metadata sync failed:",
        details,
      );
    }

    return data;
  },

  /** Validate profile URL format. */
  isValidProfileUrl(url: string): boolean {
    const canonical = canonicalizeProfileUrl(url);
    if (!canonical) return false;

    try {
      const parsedUrl = new URL(canonical);
      return /\/public_profiles\//.test(parsedUrl.pathname);
    } catch {
      return false;
    }
  },
};

export default ArcadeApiService;
