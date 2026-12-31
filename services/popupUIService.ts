import {
  arcadeTarget,
  scheduledStarts,
  hubSeasonDeadline,
  validatedDeadline,
} from "../utils/arcadeCountdown";
import { seasonTiers } from "../utils/popupSeason";
import type { ArcadeData, Milestone, UIUpdateData } from "../types";
import { LEGACY_ARCADE_DEADLINE } from "../utils/arcadeSeason";
import {
  FACILITATOR_MILESTONE_REQUIREMENTS as SHARED_FACI_REQUIREMENTS,
  FACILITATOR_MILESTONE_POINTS as SHARED_FACI_POINTS,
  syncFacilitatorRulesFromApi,
  calculateSeasonSkillPoints,
  type SkillScoringRules,
  resetFacilitatorRulesToFallback,
  calculateFacilitatorBonus,
  calculateMilestoneBonusBreakdown,
} from "./facilitatorService";

const templates = new WeakMap<HTMLElement, Node[]>();
const _numberFormat = new Intl.NumberFormat(navigator.language);

/** Format the local deadline and timezone without losing half-hour offsets.
 * @param date - Absolute countdown deadline.
 * @returns Local date, time and UTC offset.
 */
function formatCountdownDeadlineLabel(date: Date): string {
  try {
    const locale = navigator.language || "en-US";
    const time = date.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const dateText = date.toLocaleDateString(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const offset = -date.getTimezoneOffset();
    const hours = Math.floor(Math.abs(offset) / 60);
    const minutes = Math.abs(offset) % 60;
    const sign = offset >= 0 ? "+" : "-";
    const timezone = `GMT${sign}${hours}${minutes > 0 ? `:${String(minutes).padStart(2, "0")}` : ""}`;
    return `${time} ${dateText} (${timezone})`;
  } catch (error) {
    console.debug("Countdown date formatting fallback:", error);
    return date.toISOString();
  }
}

/** Resolve a localized countdown string.
 * @param key - Extension localization key.
 * @returns Localized message.
 */
function getCountdownMessage(key: string): string {
  return browser.i18n.getMessage(
    key as Parameters<typeof browser.i18n.getMessage>[0],
  );
}

/** Render a localized completion message for an expired countdown.
 * @param program - Countdown program.
 * @returns Localized completion markup.
 */
function renderEndedCountdownState(program: string | undefined): string {
  const isArcade = program?.toLowerCase() === "arcade";
  const accent = isArcade ? "text-sky-400" : "text-red-400";
  const detail = isArcade ? "text-sky-300/70" : "text-red-300/70";
  const icon = isArcade ? "fa-gamepad" : "fa-clock";
  const messageKey = isArcade
    ? "arcadeDeadlinePassed"
    : "facilitatorDeadlinePassed";
  return [
    '<div class="text-center ',
    accent,
    '">',
    '<i class="fa-solid ',
    icon,
    ' text-2xl mb-2"></i>',
    '<div class="font-bold">',
    getCountdownMessage("programEnded"),
    "</div>",
    '<div class="text-xs ',
    detail,
    '">',
    getCountdownMessage(messageKey),
    "</div>",
    "</div>",
  ].join("");
}

/** Fill all four countdown digits, including the expired zero state.
 * @param el - Countdown card.
 * @param diff - Remaining milliseconds.
 */
function renderCountdownDigits(el: HTMLElement, diff: number): void {
  const duration = Math.max(0, diff);
  const values = [
    [".countdown-days", Math.floor(duration / 86400000)],
    [".countdown-hours", Math.floor((duration % 86400000) / 3600000)],
    [".countdown-minutes", Math.floor((duration % 3600000) / 60000)],
    [".countdown-seconds", Math.floor((duration % 60000) / 1000)],
  ] as const;
  for (const [selector, value] of values) {
    const node = el.querySelector<HTMLElement>(selector);
    if (node) node.textContent = String(value).padStart(2, "0");
  }
}

/** Ensure Arcade countdown exists when Facilitator has expired.
 * @returns Arcade card and whether it was just created.
 */
function ensureArcadeInstance(): { element: HTMLElement; created: boolean } {
  const existing = document.querySelector<HTMLElement>(
    '.countdown-instance[data-program="arcade"]',
  );
  if (existing) return { element: existing, created: false };
  const container =
    document.querySelector("#milestones-section") ||
    document.querySelector("#countdown-container") ||
    document.body;
  const wrapper = document.createElement("div");
  wrapper.className =
    "countdown-card countdown-instance bg-gradient-to-r from-sky-500/20 to-indigo-500/20 backdrop-blur-md rounded-lg p-3 border border-sky-400/30";
  wrapper.setAttribute("data-program", "arcade");
  wrapper.setAttribute("data-countdown-key", "countdown_deadline_arcade");
  wrapper.setAttribute("data-countdown-toggle-key", "countdown_enabled_arcade");
  wrapper.innerHTML = `
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center">
                <i class="fa-solid fa-gamepad text-sky-400 text-lg mr-2"></i>
                <span class="text-white font-bold text-sm" data-i18n="arcadeSeasonCountdown">
                  Arcade Season Countdown
                </span>
              </div>
              <div class="text-xs text-sky-300/70 countdown-deadline-label" title="Configuration source will be displayed here">
                <span data-i18n="labelLoading">Loading...</span>
              </div>
            </div>
            <div class="flex items-center justify-center space-x-4 text-center">
              <div class="bg-black/20 rounded-lg p-2 min-w-[50px]">
                <div class="text-sky-400 font-bold text-lg countdown-days">00</div>
                <div class="text-sky-300/70 text-xs" data-i18n="labelDays">Days</div>
              </div>
              <div class="text-sky-400 text-lg">:</div>
              <div class="bg-black/20 rounded-lg p-2 min-w-[50px]">
                <div class="text-sky-400 font-bold text-lg countdown-hours">00</div>
                <div class="text-sky-300/70 text-xs" data-i18n="labelHours">Hours</div>
              </div>
              <div class="text-sky-400 text-lg">:</div>
              <div class="bg-black/20 rounded-lg p-2 min-w-[50px]">
                <div class="text-sky-400 font-bold text-lg countdown-minutes">00</div>
                <div class="text-sky-300/70 text-xs" data-i18n="labelMinutes">Minutes</div>
              </div>
              <div class="text-sky-400 text-lg">:</div>
              <div class="bg-black/20 rounded-lg p-2 min-w-[50px]">
                <div class="text-sky-400 font-bold text-lg countdown-seconds">00</div>
                <div class="text-sky-300/70 text-xs" data-i18n="labelSeconds">Seconds</div>
              </div>
            </div>
            <div class="text-xs text-sky-300/70 mt-2 text-center">
              <i class="fa-solid fa-bolt mr-1"></i>
              <span data-i18n="arcadeMotivation">Keep the momentum going and climb the Arcade leaderboard!</span>
            </div>
          `;
  container.appendChild(wrapper);
  return { element: wrapper, created: true };
}

/** Clear a previously registered countdown interval.
 * @param intervals - Active intervals by card ID.
 * @param id - Countdown card identifier.
 */
function clearCountdownInterval(
  intervals: Map<string, number>,
  id: string,
): void {
  const timerId = intervals.get(id);
  if (timerId === undefined) return;
  clearInterval(timerId);
  intervals.delete(id);
}

type CountdownRemoteConfig = Pick<
  typeof import("./firebaseService").default,
  "getStringParam" | "getBooleanParam"
>;

type CountdownConfiguration = {
  fallbackDeadline: string;
  deadlineDate: Date;
  remoteEnd: string | null;
  enabled?: boolean;
};

/**
 * Read each card's remote settings without changing the DOM during an async request.
 * @param remoteConfig - Firebase configuration provider.
 * @param element - Countdown card and its configuration keys.
 * @param facilitatorDeadline - Default deadline for the Facilitator program.
 * @returns Resolved deadline and optional availability toggle.
 */
async function readCountdownConfiguration(
  remoteConfig: CountdownRemoteConfig,
  element: HTMLElement,
  facilitatorDeadline: string,
): Promise<CountdownConfiguration> {
  const isArcade = element.dataset.program?.toLowerCase() === "arcade";
  const suffix = isArcade ? "arcade" : "facilitator";
  const key = element.dataset.countdownKey || `countdown_deadline_${suffix}`;
  const toggle =
    element.dataset.countdownToggleKey || `countdown_enabled_${suffix}`;
  const fallbackDeadline =
    isArcade || key.toLowerCase().includes("arcade")
      ? import.meta.env.WXT_COUNTDOWN_DEADLINE_ARCADE || LEGACY_ARCADE_DEADLINE
      : facilitatorDeadline;
  const config: CountdownConfiguration = {
    fallbackDeadline,
    deadlineDate: new Date(fallbackDeadline),
    remoteEnd: null,
  };
  try {
    const [deadline, enabled] = await Promise.all([
      remoteConfig.getStringParam(key, fallbackDeadline),
      remoteConfig.getBooleanParam(toggle, true),
    ]);
    config.enabled = enabled;
    config.remoteEnd = validatedDeadline(deadline);
    const configured = new Date(deadline);
    if (!Number.isNaN(configured.getTime())) config.deadlineDate = configured;
  } catch (error) {
    console.debug("Using fallback countdown configuration:", error);
  }
  return config;
}

/**
 * Read the public Hub schedule and optional remote start override for display.
 * @param remoteConfig - Firebase configuration provider.
 * @param config - Deadline configuration for the card.
 * @returns Display-only Arcade target; no scoring season is selected here.
 */
async function resolveArcadeCountdownTarget(
  remoteConfig: CountdownRemoteConfig,
  config: CountdownConfiguration,
): Promise<ReturnType<typeof arcadeTarget>> {
  const [registry, start] = await Promise.all([
    import("../utils/arcadeSeasonStorage")
      .then((module) => module.fetchArcadeRegistry())
      .catch(() => null),
    remoteConfig.getStringParam("countdown_start_arcade", "").catch(() => ""),
  ]);
  const entries = (registry as { seasons?: unknown } | null)?.seasons;
  const end = validatedDeadline(hubSeasonDeadline(registry));
  const { fallbackDeadline, remoteEnd } = config;
  return arcadeTarget(
    {
      deadline: remoteEnd ?? validatedDeadline(fallbackDeadline),
      source:
        remoteEnd && remoteEnd !== fallbackDeadline
          ? "remote"
          : import.meta.env.WXT_COUNTDOWN_DEADLINE_ARCADE
            ? "env"
            : "season-fallback",
    },
    {
      deadline: end ?? validatedDeadline(fallbackDeadline),
      source: "hub",
      starts: Array.isArray(entries) ? scheduledStarts(entries) : [],
    },
    start,
    Date.now(),
  );
}

/**
 * Restore the original countdown markup and localize an upcoming launch.
 * @param element - Arcade countdown card.
 * @param target - Resolved display target.
 */
function renderArcadeCountdownTarget(
  element: HTMLElement,
  target: ReturnType<typeof arcadeTarget>,
): void {
  if (!templates.has(element))
    templates.set(element, Array.from(element.childNodes));
  element.replaceChildren(
    ...(templates.get(element) ?? []).map((node) => node.cloneNode(true)),
  );
  const heading = element.querySelector<HTMLElement>(
    "[data-i18n=arcadeSeasonCountdown]",
  );
  if (!heading || !target.upcoming) return;
  const key =
    target.source === "estimate" ? "arcadeEstimatedStart" : "arcadeNextStart";
  heading.dataset.i18n = key;
  heading.textContent = getCountdownMessage(key);
}

/**
 * Update a card immediately and keep at most one interval for it.
 * @param element - Countdown card.
 * @param deadlineDate - Absolute display deadline.
 * @param upcoming - Whether expiry means waiting for launch.
 * @param intervals - Active intervals by card ID.
 * @param id - Countdown card identifier.
 * @param markExpired - Completion handler for an ended program.
 */
function startCountdownTimer(
  element: HTMLElement,
  deadlineDate: Date,
  upcoming: boolean,
  intervals: Map<string, number>,
  id: string,
  markExpired: () => void,
): void {
  /** Refresh digits and terminate the timer when the deadline passes. */
  const updateCountdown = (): void => {
    const diff = deadlineDate.getTime() - Date.now();
    if (diff <= 0) {
      if (upcoming) element.textContent = getCountdownMessage("arcadeWaiting");
      else markExpired();
      clearCountdownInterval(intervals, id);
      return;
    }
    renderCountdownDigits(element, diff);
  };
  updateCountdown();
  if (deadlineDate.getTime() <= Date.now()) return;
  clearCountdownInterval(intervals, id);
  intervals.set(id, setInterval(updateCountdown, 1000) as unknown as number);
}

/**
 * Resolve and render a card only while the initiating refresh remains current.
 * @param remoteConfig - Firebase configuration provider.
 * @param element - Countdown card.
 * @param facilitatorDeadline - Fallback Facilitator deadline.
 * @param intervals - Active intervals by card ID.
 * @param id - Countdown card identifier.
 * @param isCurrent - Whether the refresh still owns the countdown.
 * @param markExpired - Handler for an expired program.
 */
async function configureCountdownCard(
  remoteConfig: CountdownRemoteConfig,
  element: HTMLElement,
  facilitatorDeadline: string,
  intervals: Map<string, number>,
  id: string,
  isCurrent: () => boolean,
  markExpired: (element: HTMLElement, program: string | undefined) => void,
): Promise<void> {
  clearCountdownInterval(intervals, id);
  const config = await readCountdownConfiguration(
    remoteConfig,
    element,
    facilitatorDeadline,
  );
  if (!isCurrent()) return;
  if (config.enabled !== undefined)
    element.classList.toggle("hidden", !config.enabled);
  if (config.enabled === false) return;

  const program = element.dataset.program;
  let deadlineDate = config.deadlineDate;
  let upcoming = false;
  if (program?.toLowerCase() === "arcade") {
    const target = await resolveArcadeCountdownTarget(remoteConfig, config);
    if (!isCurrent()) return;
    if (!target.deadline) {
      markExpired(element, program);
      return;
    }
    deadlineDate = new Date(target.deadline);
    upcoming = Boolean(target.upcoming);
    renderArcadeCountdownTarget(element, target);
  }

  const label = element.querySelector<HTMLElement>(".countdown-deadline-label");
  if (label && !Number.isNaN(deadlineDate.getTime()))
    label.textContent = formatCountdownDeadlineLabel(deadlineDate);
  if (deadlineDate.getTime() <= Date.now()) {
    markExpired(element, program);
    return;
  }
  startCountdownTimer(element, deadlineDate, upcoming, intervals, id, () =>
    markExpired(element, program),
  );
}

/**
 * Service to handle UI operations for popup and options
 */
const PopupUIService = {
  scoreRenderVersion: 0,
  _countdownRunToken: 0,
  _countdownIntervals: new Map<string, number>(),
  allowSeasonMilestones: true,
  // No persistent timers now; we use small spinner icon indicators next to numeric fields
  // Cached milestones loaded from Firebase Remote Config (falls back to defaults on error)
  _arcadeMilestonesCache: null as Milestone[] | null,

  // Use shared facilitator definitions from facilitatorService
  FACILITATOR_MILESTONE_REQUIREMENTS: SHARED_FACI_REQUIREMENTS,
  FACILITATOR_MILESTONE_POINTS: SHARED_FACI_POINTS as Record<
    string | number,
    number
  >,

  /**
   * Load Arcade tier config. Local env wins unless remote is explicitly forced.
   */
  async getArcadeMilestonesJson(): Promise<string> {
    const envValue = import.meta.env.WXT_ARCADE_MILESTONES;
    const forceRemote = import.meta.env.WXT_FORCE_REMOTE_CONFIG === "true";

    if (!forceRemote && envValue?.trim()) {
      return envValue;
    }

    const firebaseService = (await import("./firebaseService")).default;

    await firebaseService.initialize(undefined, { forceRemote: true });

    try {
      await firebaseService.fetchRemoteConfig?.();
    } catch (error) {
      console.debug(
        "[getArcadeMilestonesJson] Could not fetch fresh Remote Config:",
        error,
      );
    }

    return firebaseService.getStringParam("arcade_milestones", "");
  },

  /**
   * Load Arcade milestones from local env or Remote Config.
   */
  async getArcadeMilestones(): Promise<Milestone[]> {
    console.debug("[getArcadeMilestones] START");
    const envValue = import.meta.env.WXT_ARCADE_MILESTONES;
    const forceRemote = import.meta.env.WXT_FORCE_REMOTE_CONFIG === "true";
    const shouldUseLocalCache = !forceRemote && envValue?.trim();

    // Return cached value if already loaded
    if (shouldUseLocalCache && this._arcadeMilestonesCache !== null) {
      console.debug("[getArcadeMilestones] Returning cached milestones");
      return this._arcadeMilestonesCache;
    }

    try {
      const milestonesJson = await this.getArcadeMilestonesJson();

      console.debug("[getArcadeMilestones] Config returned:", {
        length: milestonesJson?.length,
        preview: milestonesJson?.substring(0, 80),
      });

      if (!milestonesJson) {
        throw new Error(
          "Arcade milestones config is empty. Set WXT_ARCADE_MILESTONES or Remote Config arcade_milestones.",
        );
      }

      console.debug("[getArcadeMilestones] Parsing JSON...");
      const parsed = JSON.parse(milestonesJson);

      // Normalize/validate parsed items into safe Milestone[]
      const normalizeItem = (item: any): Milestone | null => {
        if (!item || typeof item !== "object") return null;
        const league =
          typeof item.league === "string" && item.league.trim()
            ? item.league.trim()
            : null;

        // Prefer numeric conversion, fall back to parseNumericPoints
        let points = Number(item.points);
        if (!Number.isFinite(points)) {
          points = this.parseNumericPoints(item.points);
        }

        if (!league || !Number.isFinite(points)) return null;

        const slots = this.parseOptionalNumber(
          item.slots ??
            item.totalSlots ??
            item.prizeSlots ??
            item.total_spots ??
            item.totalSpots,
        );
        const spotsLeft = this.parseOptionalNumber(
          item.spotsLeft ??
            item.spots_left ??
            item.available ??
            item.availableSpots ??
            item.spotsAvailable ??
            item.remainingSpots ??
            item.remainingSlots ??
            item.remaining ??
            item.availableSlots,
        );

        return {
          league,
          points,
          ...(slots !== undefined ? { slots } : {}),
          ...(spotsLeft !== undefined ? { spotsLeft } : {}),
        };
      };

      const normalized = Array.isArray(parsed)
        ? (parsed.map(normalizeItem).filter((v) => v !== null) as Milestone[])
        : [];

      // If nothing valid, stop instead of silently inventing tier data.
      if (!normalized || normalized.length === 0) {
        throw new Error(
          "Arcade milestones config is invalid or empty after normalization.",
        );
      }

      // Sort ascending by points and enforce strict monotonic increase
      normalized.sort((a, b) => a.points - b.points);
      const strict: Milestone[] = [];
      let last = -Infinity;
      for (const m of normalized) {
        if (m.points > last) {
          strict.push(m);
          last = m.points;
        } else {
          console.warn(
            "[getArcadeMilestones] Dropping non-increasing milestone:",
            m,
          );
        }
      }

      if (strict.length === 0) {
        throw new Error(
          "Arcade milestones config does not contain increasing point thresholds.",
        );
      }

      this._arcadeMilestonesCache = strict;
      console.debug(
        "✅ [getArcadeMilestones] Loaded arcade milestones:",
        strict,
      );
      return strict;
    } catch (error) {
      console.error(
        "❌ [getArcadeMilestones] ERROR loading milestones:",
        error,
      );
      throw error; // Re-throw so caller handles it
    }
  },

  /**
   * Clear cached milestones to force reload on next call
   */
  clearMilestonesCache(): void {
    this._arcadeMilestonesCache = null;
  },

  /**
   * Generic DOM element selector with type safety
   */
  querySelector<T extends HTMLElement>(selector: string): T | null {
    return document.querySelector(selector);
  },

  /**
   * Normalize userDetails payload to a consistent object shape
   */
  normalizeUserInfo(userDetails: any): any {
    if (Array.isArray(userDetails)) {
      return userDetails[0] || {};
    }
    return userDetails || {};
  },

  /**
   * Helper to convert milestone id to numeric order (ultimate -> 4)
   */
  getMilestoneNumber(milestone: string): number {
    return milestone === "ultimate" ? 4 : Number.parseInt(milestone);
  },

  /**
   * Check whether current stats meet a milestone's requirements including basePoints.
   *
   * @param current - Current badge counts for the user.
   * @param requirements - Milestone requirement thresholds.
   * @returns True when every required count and base-point threshold is met.
   */
  isMilestoneCompleted(
    current: {
      games: number;
      trivia: number;
      skills: number;
      labfree: number;
    },
    requirements: {
      games: number;
      trivia: number;
      skills: number;
      labfree: number;
      basePoints?: number;
      scoringRules?: SkillScoringRules;
    },
  ): boolean {
    const currentBasePoints =
      (Number(current.games) || 0) +
      (Number(current.trivia) || 0) +
      calculateSeasonSkillPoints(
        Number(current.skills),
        requirements.scoringRules,
      );
    return (
      current.games >= requirements.games &&
      current.trivia >= requirements.trivia &&
      current.skills >= requirements.skills &&
      current.labfree >= requirements.labfree &&
      currentBasePoints >= (requirements.basePoints ?? 0)
    );
  },

  /**
   * Update text content of an element
   */
  updateElementText(
    selector: string,
    value: string | number | null | undefined,
  ): void {
    const element = this.querySelector<HTMLElement>(selector);
    if (element) {
      element.textContent =
        value?.toString() ?? browser.i18n.getMessage("errorLoadingData");
    }
  },

  /**
   * Parse numeric points from various API shapes (string or number)
   */
  parseNumericPoints(value: unknown): number {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const match = /-?\d[\d,]*(?:\.\d+)?/.exec(value);
      return match ? Number.parseFloat(match[0].replace(/,/g, "")) : 0;
    }
    return 0;
  },

  /**
   * Parse an optional numeric Remote Config field.
   */
  parseOptionalNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    const parsed = this.parseNumericPoints(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  },

  /**
   * Return a localized message when available, otherwise the supplied fallback.
   */
  getI18nMessage(key: string, fallback: string): string {
    try {
      const message = browser.i18n.getMessage(
        key as Parameters<typeof browser.i18n.getMessage>[0],
      );
      return message || fallback;
    } catch (_) {
      return fallback;
    }
  },

  /**
   * Format points with dot thousands separators (38969 -> "38.969").
   * Values below 1000 are shown as-is (120 -> "120", not "0.120").
   */
  formatPointsThousands(value: unknown): string {
    const num = this.parseNumericPoints(value);
    if (!Number.isFinite(num)) return "0";
    return Math.trunc(num)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  },

  /**
   * Update multiple elements at once
   */
  updateElements(updates: UIUpdateData[]): void {
    for (const { selector, value } of updates) {
      this.updateElementText(selector, value);
    }
  },

  /**
   * Update avatar image
   */
  updateAvatar(profileImage?: string): void {
    const avatarElement = this.querySelector<HTMLImageElement>("#user-avatar");
    if (avatarElement) {
      avatarElement.src =
        profileImage ||
        "https://cdn.jsdelivr.net/gh/ePlus-DEV/cdn.eplus.dev/img/brand/logo.svg";
    }
  },

  /**
   * Update progress bar
   */
  updateProgressBar(progressPercent: number): void {
    const progressBar = this.querySelector<HTMLDivElement>("#progress-bar");
    if (progressBar) {
      const normalized = Math.min(100, Math.max(0, progressPercent));
      progressBar.style.width = `${normalized}%`;
    }
  },

  /**
   * Calculate league information (Arcade program)
   *
   * This implementation determines the next milestone strictly using
   * the rounded total points and derives the current league from the
   * milestone immediately below the next one. If there is no next
   * milestone the user is at MAX LEVEL.
   *
   * Milestones are loaded from Firebase Remote Config and validated.
   * If remote config is unavailable or invalid, a safe default set of
   * milestones is used so the popup can still render league/progress.
   */
  async calculateLeagueInfo(totalPoints: number, scoped?: Milestone[]) {
    const roundedPoints = Math.floor(totalPoints);
    const milestones = scoped ?? (await this.getArcadeMilestones()); // May throw error if remote config unavailable

    // Find the first milestone that requires more points than the user has
    const nextIndex = milestones.findIndex(
      (milestone) => this.parseNumericPoints(milestone.points) > roundedPoints,
    );

    const lastIndex = milestones.length - 1;
    const isMaxLevel = nextIndex === -1;

    const nextMilestone = isMaxLevel
      ? milestones[lastIndex]
      : milestones[nextIndex];

    const pointTier = isMaxLevel
      ? milestones[lastIndex]
      : nextIndex > 0
        ? milestones[nextIndex - 1]
        : null;
    const currentLeague =
      pointTier?.league ||
      this.getI18nMessage("textNotQualified", "Not qualified");
    const eligibleMilestones = milestones.filter(
      (milestone) => roundedPoints >= milestone.points,
    );
    const hasSpotsLeftData = milestones.some(
      (milestone) => milestone.spotsLeft !== undefined,
    );
    const hasPrizePoolData = milestones.some(
      (milestone) =>
        milestone.spotsLeft !== undefined || milestone.slots !== undefined,
    );
    const prizeTier =
      eligibleMilestones
        .slice()
        .reverse()
        .find((milestone) =>
          hasSpotsLeftData ? (milestone.spotsLeft ?? 0) > 0 : true,
        ) || null;
    const waterfallApplied =
      Boolean(pointTier && prizeTier) &&
      pointTier?.league !== prizeTier?.league;

    const previousMilestonePoints = pointTier?.points ?? 0;
    const progressPercent = isMaxLevel
      ? 100
      : ((totalPoints - previousMilestonePoints) /
          (nextMilestone.points - previousMilestonePoints)) *
        100;

    return {
      currentLeague,
      isMaxLevel,
      nextMilestone,
      pointTier,
      prizeTier,
      hasPrizePoolData,
      waterfallApplied,
      progressPercent,
      roundedPoints,
    };
  },

  /**
   * Format a point delta without noisy trailing zeros.
   */
  formatPointDelta(value: number): string {
    const rounded = Math.max(0, value);
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  },

  /**
   * Format estimated prize pool metadata for the compact level row.
   */
  formatPrizePoolText(
    prizeTier: Milestone | null,
    hasPrizePoolData: boolean,
    waterfallApplied: boolean,
    label?: string,
  ): string {
    if (!prizeTier) {
      return this.getI18nMessage(
        "textPrizePoolUnavailable",
        "Estimated pool: no spots left",
      );
    }

    const poolLabel =
      label || this.getI18nMessage("textPrizePool", "Estimated pool");
    const waterfall = waterfallApplied
      ? ` ${this.getI18nMessage("textViaWaterfall", "via waterfall")}`
      : "";

    if (!hasPrizePoolData || prizeTier.spotsLeft === undefined) {
      if (prizeTier.slots !== undefined) {
        const slotsLabel = this.getI18nMessage("textTotalSlots", "total slots");
        const formattedSlots = _numberFormat.format(prizeTier.slots);
        return `${poolLabel}: ${prizeTier.league}${waterfall} (${formattedSlots} ${slotsLabel})`;
      }
      return `${poolLabel}: ${prizeTier.league}${waterfall}`;
    }

    const spotsLabel = this.getI18nMessage("textSpotsLeft", "spots left");
    const formattedSpots = _numberFormat.format(prizeTier.spotsLeft);
    return `${poolLabel}: ${prizeTier.league}${waterfall} (${formattedSpots} ${spotsLabel})`;
  },

  /**
   * Update the dedicated estimated prize pool row and Waterfall tooltip.
   */
  updatePrizePoolInfo(
    nextMilestone: Milestone,
    prizeTier: Milestone | null,
    hasPrizePoolData: boolean,
    waterfallApplied: boolean,
  ): void {
    const poolInfo = this.querySelector<HTMLElement>("#prize-pool-info");
    const help = this.querySelector<HTMLElement>("#prize-pool-help");

    if (poolInfo) {
      const poolText = prizeTier
        ? this.formatPrizePoolText(
            prizeTier,
            hasPrizePoolData,
            waterfallApplied,
          )
        : hasPrizePoolData
          ? this.formatPrizePoolText(
              nextMilestone,
              hasPrizePoolData,
              false,
              this.getI18nMessage("textNextPool", "Next estimated pool"),
            )
          : this.getI18nMessage(
              "textPrizePoolDataUnavailable",
              "Estimated pool: slot data unavailable",
            );

      poolInfo.textContent = poolText;
      poolInfo.title = poolText;
    }

    if (help) {
      const tooltip = prizeTier
        ? waterfallApplied
          ? this.getI18nMessage(
              "textWaterfallTooltipApplied",
              "This is an estimate based on your points and the latest available pool slots. Your point tier appears full, so the estimate rolls down to the available tier shown here. Final eligibility is decided by Google's prize allocation.",
            )
          : this.getI18nMessage(
              "textWaterfallTooltipEligible",
              "This is an estimate based on your points and the latest available pool slots. Final eligibility is decided by Google's first-come, first-served prize allocation.",
            )
        : this.getI18nMessage(
            "textWaterfallTooltipNext",
            "You have not reached the next prize tier yet. This shows the next estimated pool and how many more points you need.",
          );

      help.setAttribute("data-tooltip", tooltip);
    }
  },

  /**
   * Update league information display
   */
  updateLeagueInfo(
    currentLeague: string,
    isMaxLevel: boolean,
    nextMilestonePoints: number,
    totalPoints: number,
    nextMilestone: Milestone,
    prizeTier: Milestone | null = null,
    hasPrizePoolData = false,
    waterfallApplied = false,
  ): void {
    this.updateElementText(
      "#current-level",
      `${browser.i18n.getMessage("textCurrentLevel")}: ${currentLeague}`,
    );

    const nextLevelText = isMaxLevel
      ? browser.i18n.getMessage("textMaxLevel")
      : `${browser.i18n.getMessage("textNextLevelInPoints")}: ${this.formatPointDelta(
          nextMilestonePoints - totalPoints,
        )} ${browser.i18n.getMessage("textPoints")}`;

    this.updateElementText("#next-level", nextLevelText);
    this.updatePrizePoolInfo(
      nextMilestone,
      prizeTier,
      hasPrizePoolData,
      waterfallApplied,
    );
  },

  /**
   * Update last updated timestamp
   */
  updateLastUpdated(lastUpdated?: string): void {
    this.updateElementText(
      "#last-updated",
      `${browser.i18n.getMessage("labelLastUpdated")}: ${
        lastUpdated
          ? new Date(lastUpdated).toLocaleString(navigator.language)
          : "N/A"
      }`,
    );
  },

  /**
   * Format a number for small avatar badge. Examples: 0 -> 0, 1200 -> 1.2k, 1000000 -> 1M
   */
  formatAvatarBadge(value: number): string {
    const num = Math.floor(Number(value) || 0);
    if (num < 1000) return String(num);
    if (num < 1000000)
      return `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`;
    return `${(num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1)}M`;
  },

  /**
   * Show/hide elements
   */
  toggleElementVisibility(selector: string, show: boolean): void {
    const element = this.querySelector(selector);
    if (element) {
      element.classList.toggle("hidden", !show);
    }
  },

  /**
   * Show error state
   */
  showErrorState(): void {
    this.scoreRenderVersion++;
    this.allowSeasonMilestones = false;
    this.querySelector("#prize-pool-help")?.removeAttribute("data-tooltip");
    this.querySelector("#avatar-score-badge")?.removeAttribute("title");
    this.querySelector("#prize-pool-info")?.removeAttribute("title");
    for (const selector of [
      "#game-badge-count",
      "#trivia-badge-count",
      "#skill-badge-count",
      "#special-points-count",
      "#last-updated",
      "#current-level",
      "#next-level",
      "#prize-pool-info",
      "#avatar-score-badge",
      "#bonus-points",
    ]) {
      this.updateElementText(selector, "");
    }
    this.updateProgressBar(0);
    this.querySelector("#points-breakdown-card")?.classList.add("hidden");
    this.querySelector("#milestones-section")?.classList.add("hidden");
    const updates: UIUpdateData[] = [
      {
        selector: "#user-name",
        value: browser.i18n.getMessage("errorLoadingData"),
      },
      { selector: "#league", value: browser.i18n.getMessage("textPoints") },
      {
        selector: "#total-points",
        value: "—",
      },
      { selector: "#arcade-points", value: "—" },
    ];
    this.updateElements(updates);
  },

  /**
   * Show loading state
   */
  showLoadingState(): void {
    this.scoreRenderVersion++;
    this.allowSeasonMilestones = false;
    const updates: UIUpdateData[] = [
      {
        selector: "#user-name",
        value: browser.i18n.getMessage("labelLoading"),
      },
      { selector: "#league", value: browser.i18n.getMessage("labelLoading") },
      {
        selector: "#total-points",
        value: browser.i18n.getMessage("labelLoading"),
      },
      {
        selector: "#arcade-points",
        value: browser.i18n.getMessage("labelLoading"),
      },
    ];
    this.updateElements(updates);
  },

  /**
   * Show a focused loading state for numeric point elements only.
   * Used when the user clicks "Update Points" so values visibly indicate
   * they're being refreshed while the network request is in-flight.
   */
  /**
   * Show small spinner icons next to numeric fields while refresh is in-flight.
   * This keeps the current numbers visible and provides a subtle loading affordance.
   */
  showNumbersLoadingIndicator(): void {
    const selectors = [
      "#arcade-points",
      "#total-points",
      "#game-badge-count",
      "#trivia-badge-count",
      "#skill-badge-count",
      "#special-points-count",
      "#base-points",
      "#bonus-points",
      "#total-combined-points",
      "#avatar-score-badge",
    ];

    for (const sel of selectors) {
      const el = this.querySelector<HTMLElement>(sel);
      if (!el) continue;

      // Avoid adding duplicate indicators
      if (el.parentElement?.querySelector(".number-loading-indicator"))
        continue;

      const spinner = document.createElement("i");
      spinner.className =
        "fa-solid fa-spinner animate-spin text-xs number-loading-indicator ml-2";
      spinner.setAttribute("aria-hidden", "true");

      // Insert after element
      el.insertAdjacentElement("afterend", spinner);
    }
  },

  /**
   * Remove spinner icons previously inserted by `showNumbersLoadingIndicator`.
   */
  hideNumbersLoadingIndicator(): void {
    const indicators = document.querySelectorAll(".number-loading-indicator");
    for (const ind of indicators) {
      ind.parentElement?.removeChild(ind);
    }
  },

  /**
   * Apply skeleton shimmer placeholders to numeric elements.
   * This preserves layout while indicating values are refreshing.
   */
  showNumbersSkeleton(): void {
    this.scoreRenderVersion++;
    const selectors = [
      "#arcade-points",
      "#total-points",
      "#game-badge-count",
      "#trivia-badge-count",
      "#skill-badge-count",
      "#special-points-count",
      "#base-points",
      "#bonus-points",
      "#total-combined-points",
      "#avatar-score-badge",
    ];

    for (const sel of selectors) {
      const el = this.querySelector<HTMLElement>(sel);
      if (!el) continue;
      // Mark busy for assistive tech
      el.setAttribute("aria-busy", "true");
      // Add skeleton class if not present
      el.classList.add("skeleton");
    }
  },

  /**
   * Remove skeleton shimmer placeholders and restore accessible state.
   */
  hideNumbersSkeleton(): void {
    const selectors = [
      "#arcade-points",
      "#total-points",
      "#game-badge-count",
      "#trivia-badge-count",
      "#skill-badge-count",
      "#special-points-count",
      "#base-points",
      "#bonus-points",
      "#total-combined-points",
      "#avatar-score-badge",
    ];

    for (const sel of selectors) {
      const el = this.querySelector<HTMLElement>(sel);
      if (!el) continue;
      el.removeAttribute("aria-busy");
      el.classList.remove("skeleton");
    }
  },

  /**
   * Resolve season eligibility and the facilitator bonus missing from the API total.
   * @param data - Season score and facilitator counts.
   * @param includeFacilitator - Account participation setting.
   * @returns Rule availability and bonus to add locally.
   */
  async resolveScoreBonus(
    data: ArcadeData,
    includeFacilitator: boolean,
  ): Promise<{ hasSeasonRules: boolean; facilitatorBonus: number }> {
    const version = this.scoreRenderVersion;
    const { faciCounts } = data;
    // Check Firebase config - is Facilitator program globally enabled?
    const defaultFacilitatorEnabled =
      import.meta.env.WXT_COUNTDOWN_ENABLED_FACILITATOR !== "false";
    let facilitatorGloballyEnabled = defaultFacilitatorEnabled;
    try {
      const firebaseService = (await import("./firebaseService")).default;
      if (!firebaseService.isInitialized()) {
        await firebaseService.initialize();
      }
      facilitatorGloballyEnabled = await firebaseService.getBooleanParam(
        "countdown_enabled_facilitator",
        defaultFacilitatorEnabled,
      );
    } catch (error) {
      console.debug("Could not check facilitator global status:", error);
    }

    if (version !== this.scoreRenderVersion)
      return { hasSeasonRules: false, facilitatorBonus: 0 };
    // Calculate facilitator bonus points only if:
    // 1. Account has facilitatorProgram enabled (includeFacilitator = true) AND
    // 2. Firebase config allows it globally (facilitatorGloballyEnabled = true)
    const synced = syncFacilitatorRulesFromApi(
      data.facilitator,
      data.season?.scoringRules,
    );
    if (!synced) resetFacilitatorRulesToFallback();
    const hasSeasonRules =
      synced || !data.season?.id || data.season.id === "2026";
    const shouldCalculateBonus =
      hasSeasonRules &&
      includeFacilitator &&
      facilitatorGloballyEnabled &&
      data.facilitator?.bonusIncludedInTotal !== true;
    const facilitatorBonus = shouldCalculateBonus
      ? calculateFacilitatorBonus(faciCounts, data.facilitator)
      : 0;

    console.debug(
      `📊 Facilitator Bonus Calculation: account=${includeFacilitator}, global=${facilitatorGloballyEnabled}, bonus=${facilitatorBonus}`,
    );

    return { hasSeasonRules, facilitatorBonus };
  },

  /**
   * Render only tier data for the current score, ignoring delayed results from other accounts.
   * @param data - Season metadata for this response.
   * @param finalTotalPoints - Points including any eligible bonus.
   * @param version - Render generation captured before the first await.
   * @returns Resolves after rendering or discarding an obsolete tier result.
   */
  async renderSeasonLeague(
    data: ArcadeData,
    finalTotalPoints: number,
    version: number,
  ): Promise<void> {
    // Update league info with bonus points included
    try {
      const scoped = seasonTiers(data.season);
      if (scoped && !scoped.length) {
        this.updateElementText(
          "#current-level",
          this.getI18nMessage("textTiersPending", "Tiers pending"),
        );
        this.updateElementText("#next-level", "");
        this.updateProgressBar(0);
        const pool = this.querySelector<HTMLElement>("#prize-pool-info");
        if (pool) {
          pool.textContent = "";
          pool.title = "";
        }
        this.querySelector<HTMLElement>("#prize-pool-help")?.removeAttribute(
          "data-tooltip",
        );
      } else {
        const leagueInfo = await this.calculateLeagueInfo(
          finalTotalPoints,
          scoped,
        );
        if (version !== this.scoreRenderVersion) return;
        this.updateLeagueInfo(
          leagueInfo.currentLeague,
          leagueInfo.isMaxLevel,
          leagueInfo.nextMilestone.points,
          finalTotalPoints,
          leagueInfo.nextMilestone,
          leagueInfo.prizeTier,
          leagueInfo.hasPrizePoolData,
          leagueInfo.waterfallApplied,
        );
        this.updateProgressBar(leagueInfo.progressPercent);
      }
    } catch (error) {
      if (version !== this.scoreRenderVersion) return;
      console.error(
        "❌ Failed to load arcade milestones for league calculation:",
        error,
      );
      // Show error message but continue with basic UI update
      this.showMessage(
        "#error-message",
        browser.i18n.getMessage("errorLoadingData"),
        ["text-red-500"],
      );
    }
  },

  /**
   * Update main UI with arcade data.
   *
   * Note: includeFacilitator parameter from caller indicates account setting.
   * We additionally check Firebase Remote Config for global program availability.
   *
   * @param data - Normalized Arcade API or cached snapshot payload.
   * @param includeFacilitator - Whether the active account participates in Facilitator.
   * @param displayNameOverride - Optional account nickname/label taking priority over userName.
   */
  async updateMainUI(
    data: ArcadeData,
    includeFacilitator = false,
    displayNameOverride?: string,
  ): Promise<void> {
    const version = ++this.scoreRenderVersion;
    const { userDetails, arcadePoints, lastUpdated, faciCounts } = data;
    const userInfo = this.normalizeUserInfo(userDetails);
    const { userName, league, points, profileImage } = userInfo;
    const {
      totalPoints = data.totalArcadePoints ?? 0,
      gamePoints = 0,
      triviaPoints = 0,
      skillPoints = 0,
      specialPoints = 0,
    } = arcadePoints || {};

    const { hasSeasonRules, facilitatorBonus } = await this.resolveScoreBonus(
      data,
      includeFacilitator,
    );
    if (version !== this.scoreRenderVersion) return;
    this.allowSeasonMilestones = hasSeasonRules;
    // Add bonus points to total
    const finalTotalPoints = totalPoints + facilitatorBonus;

    // Update basic info
    const updates: UIUpdateData[] = [
      { selector: "#arcade-points", value: finalTotalPoints },
      {
        selector: "#user-name",
        value:
          displayNameOverride ||
          userName ||
          browser.i18n.getMessage("anonymous"),
      },
      { selector: "#league", value: league || browser.i18n.getMessage("vip") },
      {
        selector: "#total-points",
        // Show API points if present, otherwise finalTotalPoints. Format as thousands with 3 decimals.
        value: `${this.formatPointsThousands(
          points ?? finalTotalPoints ?? 0,
        )} ${browser.i18n.getMessage("textPoints")}`,
      },
      { selector: "#game-badge-count", value: gamePoints },
      { selector: "#trivia-badge-count", value: triviaPoints },
      { selector: "#skill-badge-count", value: skillPoints },
      { selector: "#special-points-count", value: specialPoints },
    ];

    // Show/hide detailed breakdown card
    const breakdownCard = this.querySelector("#points-breakdown-card");
    if (breakdownCard) {
      if (facilitatorBonus > 0) {
        breakdownCard.classList.remove("hidden");
        this.updateElementText(
          "#base-points",
          `${totalPoints} ${browser.i18n.getMessage("textPoints")}`,
        );
        this.updateElementText(
          "#bonus-points",
          `+${facilitatorBonus} ${browser.i18n.getMessage("textPoints")}`,
        );
        this.updateElementText(
          "#total-combined-points",
          `${finalTotalPoints} ${browser.i18n.getMessage("textPoints")}`,
        );
      } else {
        breakdownCard.classList.add("hidden");
      }
    }

    this.updateElements(updates);
    this.updateAvatar(profileImage);

    // Update small avatar overlay badge with abbreviated total points
    try {
      const avatarBadge = this.querySelector<HTMLElement>(
        "#avatar-score-badge",
      );
      if (avatarBadge) {
        avatarBadge.textContent = this.formatAvatarBadge(finalTotalPoints);
        avatarBadge.title = `${finalTotalPoints} ${browser.i18n.getMessage(
          "textPoints",
        )}`;
      }
    } catch (e) {
      // Non-fatal: continue if avatar badge update fails
      console.debug("Avatar badge update skipped:", e);
    }

    await this.renderSeasonLeague(data, finalTotalPoints, version);
    if (version !== this.scoreRenderVersion) return;
    this.updateLastUpdated(lastUpdated);

    // Show arcade points section
    this.toggleElementVisibility("#arcade-points", true);

    // Show/hide milestone section based on current account's facilitator program
    if (hasSeasonRules) {
      this.updateMilestoneSection();
    } else {
      this.querySelector("#milestones-section")?.classList.add("hidden");
      this.querySelector("#milestone-program-badge")?.classList.add("hidden");
    }

    if (hasSeasonRules && faciCounts) {
      this.updateMilestoneData(faciCounts, data.facilitator);
    }

    // Start countdown timer
    this.startFacilitatorCountdown();
  },

  /**
   * Test function to simulate milestone data with provided API data
   */
  testMilestoneWithAPIData(): void {
    // Test data from user's API response
    const testFaciCounts = {
      faciGame: 11,
      faciTrivia: 8,
      faciSkill: 54,
      faciCompletion: 24,
    };

    this.updateMilestoneData(testFaciCounts);

    // Force show milestone section for testing
    const milestoneSection = this.querySelector("#milestones-section");
    if (milestoneSection) {
      milestoneSection.classList.remove("hidden");
    }
  },

  /**
   * Update options UI with arcade data (specific for options page)
   */
  updateOptionsUI(data: ArcadeData): void {
    const { userDetails, arcadePoints } = data;
    const userInfo = this.normalizeUserInfo(userDetails);
    const { userName, league, points, profileImage } = userInfo;
    const { totalPoints = 0 } = arcadePoints || {};

    // Update user info in options page (different selectors than popup)
    const updates: UIUpdateData[] = [
      { selector: "#user-name", value: userName || "Anonymous" },
      { selector: "#league", value: league || "VIP" },
      {
        selector: "#total-points",
        value: `${this.formatPointsThousands(
          points ?? totalPoints ?? 0,
        )} ${browser.i18n.getMessage("textPoints")}`,
      },
      {
        selector: "#arcade-total-points",
        value: `${this.formatPointsThousands(
          totalPoints,
        )} ${browser.i18n.getMessage("textPoints")}`,
      },
    ];

    this.updateElements(updates);
    this.updateAvatar(profileImage);

    // Show arcade points section
    this.toggleElementVisibility("#arcade-points", true);
  },

  /**
   * Show message with styling
   */
  showMessage(
    selector: string,
    message: string,
    classes: string[],
    timeout = 6000,
  ): void {
    const element = this.querySelector(selector);
    if (element) {
      element.textContent = message;
      element.classList.remove("hidden");
      element.classList.add(...classes);
      setTimeout(() => element.classList.add("hidden"), timeout);
    }
  },

  /**
   * Toggle button states
   */
  toggleButtonState(
    buttons: NodeListOf<HTMLButtonElement>,
    disabled: boolean,
  ): void {
    for (const button of buttons) {
      button.disabled = disabled;
    }
  },

  /**
   * Toggle CSS classes on elements
   */
  toggleClass(
    elements: NodeListOf<HTMLElement>,
    className: string,
    add: boolean,
  ): void {
    for (const element of elements) {
      element.classList.toggle(className, add);
    }
  },

  /**
   * Update milestone section visibility based on BOTH:
   * 1. Current account's facilitator program setting
   * 2. Firebase Remote Config (countdown_enabled_arcade)
   *
   * This allows hiding Facilitator for entire season even if users have it enabled
   */
  async updateMilestoneSection(): Promise<void> {
    const version = this.scoreRenderVersion;
    if (!this.allowSeasonMilestones) return;
    const milestoneSection = this.querySelector("#milestones-section");
    const milestoneBadge = this.querySelector("#milestone-program-badge");
    if (!milestoneSection) return;

    try {
      // Import services dynamically to avoid circular dependency
      const AccountService = (await import("./accountService")).default;
      const firebaseService = (await import("./firebaseService")).default;

      // Initialize Firebase first — getBooleanParam returns the fallback
      // (false) when it is not initialized, hiding the section incorrectly.
      if (!firebaseService.isInitialized()) {
        await firebaseService.initialize();
      }

      const defaultFacilitatorEnabled =
        import.meta.env.WXT_COUNTDOWN_ENABLED_FACILITATOR !== "false";
      const defaultArcadeEnabled =
        import.meta.env.WXT_COUNTDOWN_ENABLED_ARCADE !== "false";
      const [currentAccount, facilitatorGloballyEnabled, arcadeEnabled] =
        await Promise.all([
          AccountService.getActiveAccount(),
          firebaseService.getBooleanParam(
            "countdown_enabled_facilitator",
            defaultFacilitatorEnabled,
          ),
          firebaseService.getBooleanParam(
            "countdown_enabled_arcade",
            defaultArcadeEnabled,
          ),
        ]);

      if (version !== this.scoreRenderVersion || !this.allowSeasonMilestones)
        return;
      // Show milestone section ONLY if:
      // 1. Account has facilitatorProgram enabled AND Facilitator is globally enabled
      // OR 2. Arcade is enabled
      const shouldShowFacilitator =
        currentAccount?.facilitatorProgram === true &&
        facilitatorGloballyEnabled === true;

      if (shouldShowFacilitator) {
        // Show milestone section for facilitator
        milestoneSection.classList.remove("hidden");
        if (milestoneBadge) {
          milestoneBadge.innerHTML = `
            <i class="fa-solid fa-chalkboard-teacher mr-1"></i>
            Facilitator
          `;
          milestoneBadge.className =
            "ml-2 text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full";
        }
        console.debug("✅ Facilitator: Showing (account=true, global=true)");
      } else if (arcadeEnabled) {
        // Show milestone section for arcade
        milestoneSection.classList.remove("hidden");
        if (milestoneBadge) {
          milestoneBadge.innerHTML = `
            <i class="fa-solid fa-gamepad mr-1"></i>
            Arcade
          `;
          milestoneBadge.className =
            "ml-2 text-xs bg-gradient-to-r from-sky-500 to-indigo-500 text-white px-2 py-1 rounded-full";
        }
        console.debug("✅ Arcade: Showing (arcade enabled)");
      } else {
        // Hide milestone section
        milestoneSection.classList.add("hidden");
        console.debug(
          `❌ Milestones: Hidden (facilitator=${facilitatorGloballyEnabled}, arcade=${arcadeEnabled})`,
        );
      }
    } catch (error) {
      if (version !== this.scoreRenderVersion) return;
      console.error("Error updating milestone section:", error);
      // Hide milestone section on error
      milestoneSection.classList.add("hidden");
    }
  },

  /**
   * Render milestone progress and the additional bonus for one account.
   * @param faciCounts - Completed badge counts.
   * @param facilitator - Matching API bonus metadata, when available.
   */
  updateMilestoneData(
    faciCounts: any,
    facilitator?: ArcadeData["facilitator"],
  ): void {
    if (!faciCounts) return;

    const {
      faciGame = 0,
      faciTrivia = 0,
      faciSkill = 0,
      faciCompletion = 0,
    } = faciCounts;

    // Calculate bonus breakdown using shared facilitator service
    const bonusBreakdown = calculateMilestoneBonusBreakdown(
      faciCounts,
      facilitator,
    );

    // Update each facilitator milestone
    for (const [milestone, requirements] of Object.entries(
      this.FACILITATOR_MILESTONE_REQUIREMENTS,
    )) {
      this.updateSingleMilestone(
        milestone,
        {
          games: faciGame,
          trivia: faciTrivia,
          skills: faciSkill,
          labfree: faciCompletion,
        },
        requirements,
      );
    }

    // Update total bonus summary
    const totalBonus = bonusBreakdown.total;
    this.updateElementText("#total-facilitator-bonus", `${totalBonus} points`);
    // Update milestone bonus breakdown display and total
    this.updateBreakdownItems(bonusBreakdown);
    this.updateBreakdownTotal(bonusBreakdown);

    // Setup milestone card click handlers
    this.setupMilestoneCardHandlers();

    // Setup breakdown card toggle
    this.setupBreakdownToggle();
  },

  /**
   * Update the individual breakdown items in the UI
   */
  updateBreakdownItems(bonusBreakdown: any): void {
    const breakdownItems = document.querySelectorAll(".breakdown-item");
    if (breakdownItems.length < 4) return;

    const milestones = ["1", "2", "3", "ultimate"];
    for (const [index, milestone] of milestones.entries()) {
      const item = breakdownItems[index];
      const pointsElement = item.querySelector(".breakdown-points");
      if (!pointsElement) continue;

      const points =
        bonusBreakdown.milestones[
          milestone as keyof typeof bonusBreakdown.milestones
        ];
      pointsElement.textContent = points > 0 ? `+${points}` : "+0";

      // Update styling based on earned status
      if (points > 0) {
        pointsElement.classList.remove("text-gray-400");
        pointsElement.classList.add("text-green-600", "font-semibold");
      } else {
        pointsElement.classList.remove("text-green-600", "font-semibold");
        pointsElement.classList.add("text-gray-400");
      }
    }
  },

  /**
   * Update the breakdown total display
   */
  updateBreakdownTotal(bonusBreakdown: any): void {
    const breakdownTotal = document.querySelector("#breakdown-total");
    if (breakdownTotal) {
      breakdownTotal.textContent = `+${bonusBreakdown.total}`;
    }
  },

  /**
   * Setup click handler for points breakdown card toggle
   */
  setupBreakdownToggle(): void {
    const breakdownCard = this.querySelector("#points-breakdown-card");
    const breakdownDetails = this.querySelector("#breakdown-details");
    const toggleIcon = this.querySelector("#breakdown-toggle");

    if (breakdownCard && breakdownDetails && toggleIcon) {
      // Guard against re-binding on every updateMilestoneData call —
      // duplicate handlers would toggle the card open and shut in one click.
      if ((breakdownCard as HTMLElement).dataset.toggleBound === "true") return;
      (breakdownCard as HTMLElement).dataset.toggleBound = "true";

      breakdownCard.addEventListener("click", (e) => {
        e.preventDefault();

        const isCollapsed = breakdownDetails.classList.contains("hidden");

        if (isCollapsed) {
          breakdownDetails.classList.remove("hidden");
          toggleIcon.classList.remove("fa-chevron-down");
          toggleIcon.classList.add("fa-chevron-up");
        } else {
          breakdownDetails.classList.add("hidden");
          toggleIcon.classList.remove("fa-chevron-up");
          toggleIcon.classList.add("fa-chevron-down");
        }
      });
    }
  },

  // Facilitator calculations are provided by the shared facilitatorService

  /**
   * Setup click handlers for milestone cards to toggle details
   */
  setupMilestoneCardHandlers(): void {
    const milestoneCards = document.querySelectorAll(".milestone-card");

    for (const card of milestoneCards) {
      // Remove any existing listeners
      const newCard = card.cloneNode(true) as HTMLElement;
      card.parentNode?.replaceChild(newCard, card);

      newCard.addEventListener("click", (e) => {
        e.preventDefault();
        const milestone = newCard.dataset.milestone;
        if (milestone) {
          this.toggleMilestoneDetails(milestone);
        }
      });
    }
  },

  /**
   * Calculate progress across active milestone requirements without 0/0 NaN artifacts.
   *
   * @param current - Current badge counts for the user.
   * @param requirements - Milestone requirement thresholds.
   * @returns Normalized completion percentage, flags, and per-category percentages.
   */
  calculateProgressMethods(
    current: {
      games: number;
      trivia: number;
      skills: number;
      labfree: number;
    },
    requirements: {
      games: number;
      trivia: number;
      skills: number;
      labfree: number;
      basePoints?: number;
      scoringRules?: SkillScoringRules;
    },
  ): {
    binary: number;
    isCompleted: boolean;
    completedCount: number;
    totalRequirements: number;
    details: {
      gameProgress: number;
      triviaProgress: number;
      skillProgress: number;
      labfreeProgress: number;
    };
  } {
    /**
     * Compute bounded percentage for one category, returning 0 when unrequired.
     *
     * @param earned - Earned count in this category.
     * @param required - Required threshold in this category.
     * @returns Percentage between 0 and 100.
     */
    const computeCategoryPercent = (
      earned: number,
      required: number,
    ): number => {
      if (required <= 0) return 0;
      return Math.round(Math.min(earned / required, 1) * 10000) / 100;
    };

    const currentBasePoints =
      (Number(current.games) || 0) +
      (Number(current.trivia) || 0) +
      calculateSeasonSkillPoints(
        Number(current.skills),
        requirements.scoringRules,
      );
    const basePointsRequired = Number(requirements.basePoints) || 0;

    const activeRequirements: boolean[] = [];
    if (requirements.games > 0) {
      activeRequirements.push(current.games >= requirements.games);
    }
    if (requirements.trivia > 0) {
      activeRequirements.push(current.trivia >= requirements.trivia);
    }
    if (requirements.skills > 0) {
      activeRequirements.push(current.skills >= requirements.skills);
    }
    if (requirements.labfree > 0) {
      activeRequirements.push(current.labfree >= requirements.labfree);
    }
    if (basePointsRequired > 0) {
      activeRequirements.push(currentBasePoints >= basePointsRequired);
    }

    const totalRequirements = activeRequirements.length;
    const completedCount = activeRequirements.filter(Boolean).length;
    const binary =
      totalRequirements > 0
        ? Math.round((completedCount / totalRequirements) * 100)
        : 0;
    const isCompleted =
      totalRequirements > 0 && completedCount === totalRequirements;

    return {
      binary,
      isCompleted,
      completedCount,
      totalRequirements,
      details: {
        gameProgress: computeCategoryPercent(current.games, requirements.games),
        triviaProgress: computeCategoryPercent(
          current.trivia,
          requirements.trivia,
        ),
        skillProgress: computeCategoryPercent(
          current.skills,
          requirements.skills,
        ),
        labfreeProgress: computeCategoryPercent(
          current.labfree,
          requirements.labfree,
        ),
      },
    };
  },

  /**
   * Toggle milestone details visibility
   */
  toggleMilestoneDetails(milestone: string): void {
    const detailsElement = this.querySelector(
      `.milestone-card[data-milestone="${milestone}"] .milestone-details`,
    );
    if (detailsElement) {
      detailsElement.classList.toggle("hidden");
    }
  },

  /**
   * Update a single milestone card with progress data
   */
  updateSingleMilestone(
    milestone: string,
    current: any,
    requirements: any,
  ): void {
    // Update individual counts
    this.updateElementText(
      `.milestone-${milestone}-games`,
      `${Math.min(current.games, requirements.games)}/${requirements.games}${
        current.games >= requirements.games ? " ✓" : ""
      }`,
    );

    this.updateElementText(
      `.milestone-${milestone}-trivia`,
      `${Math.min(current.trivia, requirements.trivia)}/${requirements.trivia}${
        current.trivia >= requirements.trivia ? " ✓" : ""
      }`,
    );

    this.updateElementText(
      `.milestone-${milestone}-skills`,
      `${Math.min(current.skills, requirements.skills)}/${requirements.skills}${
        current.skills >= requirements.skills ? " ✓" : ""
      }`,
    );

    this.updateElementText(
      `.milestone-${milestone}-labfree`,
      `${Math.min(current.labfree, requirements.labfree)}/${
        requirements.labfree
      }${current.labfree >= requirements.labfree ? " ✓" : ""}`,
    );

    // Calculate overall progress using different methods
    const progressMethods = this.calculateProgressMethods(
      current,
      requirements,
    );

    // Use Binary Completion method as default
    const progressPercent = progressMethods.binary; // Binary: completion-based (3/4 = 75%)
    const isCompleted = progressMethods.isCompleted;

    // Update progress element and status icon via helpers
    this.updateProgressElement(milestone, progressPercent, progressMethods);
    this.updateStatusIcon(milestone, isCompleted, progressPercent);
  },

  /**
   * Update the progress element text, tooltip, and status color classes.
   *
   * @param milestone - Milestone key (1, 2, 3, or ultimate).
   * @param progressPercent - Rounded binary completion percentage.
   * @param progressMethods - Calculated milestone breakdown and requirement totals.
   */
  updateProgressElement(
    milestone: string,
    progressPercent: number,
    progressMethods: {
      binary: number;
      completedCount?: number;
      totalRequirements?: number;
      details: {
        gameProgress: number;
        triviaProgress: number;
        skillProgress: number;
        labfreeProgress: number;
      };
    },
  ): void {
    const progressElement = this.querySelector(
      `.milestone-${milestone}-progress`,
    );
    if (!progressElement) return;

    progressElement.textContent = `${progressPercent}%`;

    const totalRequirements = progressMethods.totalRequirements ?? 4;
    const completedCount =
      progressMethods.completedCount ??
      Math.round((progressMethods.binary / 100) * totalRequirements);
    const tooltip = `Progress: ${progressMethods.binary}% (${completedCount}/${totalRequirements} requirements met)

Details:
• Games: ${progressMethods.details.gameProgress}%
• Trivia: ${progressMethods.details.triviaProgress}%
• Skills: ${progressMethods.details.skillProgress}%
• Lab-free: ${progressMethods.details.labfreeProgress}%`;

    progressElement.setAttribute("title", tooltip);
    progressElement.style.cursor = "help";

    // Update progress text color without wiping other classes
    const removable = [
      "text-green-400",
      "text-orange-400",
      "text-gray-400",
      "font-bold",
    ];
    progressElement.classList.remove(...removable);

    if (progressPercent === 100) {
      progressElement.classList.add("text-green-400", "font-bold");
    } else if (progressPercent > 0) {
      progressElement.classList.add("text-orange-400", "font-bold");
    } else {
      progressElement.classList.add("text-gray-400", "font-bold");
    }
  },

  /**
   * Update the status icon element based on completion and progress
   */
  updateStatusIcon(
    milestone: string,
    isCompleted: boolean,
    progressPercent: number,
  ): void {
    const statusIcon = this.querySelector(`.milestone-${milestone}-status`);
    if (!statusIcon) return;

    // Remove known icon and color classes so we don't duplicate or leave stale
    const iconRemovable = [
      "fa-check-circle",
      "fa-clock",
      "fa-circle",
      "fa-clock-o",
      "fa-solid",
    ];
    const colorRemovable = [
      "text-green-400",
      "text-orange-400",
      "text-gray-400",
    ];
    statusIcon.classList.remove(...iconRemovable, ...colorRemovable);

    // Ensure base classes remain (do not wipe other unrelated classes)
    statusIcon.classList.add(
      "fa-solid",
      `milestone-${milestone}-status`,
      "text-sm",
    );

    if (isCompleted) {
      statusIcon.classList.add("fa-check-circle", "text-green-400");
      statusIcon.title = browser.i18n.getMessage("statusCompleted");
    } else if (progressPercent > 0) {
      statusIcon.classList.add("fa-clock", "text-orange-400");
      statusIcon.title = browser.i18n.getMessage("statusInProgress");
    } else {
      statusIcon.classList.add("fa-circle", "text-gray-400");
      statusIcon.title = browser.i18n.getMessage("statusNotStarted");
    }
  },

  /**
   * Hide countdown display when disabled
   */
  hideCountdownDisplay(): void {
    const countdownSection = this.querySelector("#countdown-container");
    if (countdownSection) {
      countdownSection.classList.add("hidden");
    }
  },

  /**
   * Show countdown display when enabled
   */
  showCountdownDisplay(): void {
    const countdownSection = this.querySelector("#countdown-container");
    if (countdownSection) {
      countdownSection.classList.remove("hidden");
    }
  },

  /**
   * Start facilitator program countdown timer with Firebase Remote Config
   * while deduplicating concurrent startup invocations.
   */
  async startFacilitatorCountdown(): Promise<void> {
    const runToken = ++this._countdownRunToken;
    const firebaseService = (await import("./firebaseService")).default;
    if (this._countdownRunToken !== runToken) return;
    const intervals = this._countdownIntervals;
    let createdArcadeInstance = false;
    const facilitatorDeadline =
      import.meta.env.WXT_COUNTDOWN_DEADLINE_FACILITATOR ||
      `${new Date().getFullYear()}-12-31T23:59:59+05:30`;

    /**
     * Render an ended program and make the Arcade countdown available.
     * @param element - Expired countdown card.
     * @param program - Expired program.
     */
    const markExpired = (
      element: HTMLElement,
      program: string | undefined,
    ): void => {
      if (program === "arcade" && !templates.has(element))
        templates.set(element, Array.from(element.childNodes));
      renderCountdownDigits(element, 0);
      element.innerHTML = renderEndedCountdownState(program);
      if (program?.toLowerCase() !== "facilitator") return;
      const { element: arcade, created } = ensureArcadeInstance();
      if (created) createdArcadeInstance = true;
      this.showCountdownDisplay();
      arcade.classList.remove("hidden");
    };

    try {
      if (!firebaseService.isInitialized()) await firebaseService.initialize();
    } catch (error) {
      console.debug("Countdown Firebase initialization fallback:", error);
    }
    if (this._countdownRunToken !== runToken) return;

    const instances = Array.from(
      document.querySelectorAll<HTMLElement>(".countdown-instance"),
    );
    for (const [index, element] of instances.entries()) {
      if (this._countdownRunToken !== runToken) return;
      const id = element.id || `countdown-${index}`;
      await configureCountdownCard(
        firebaseService,
        element,
        facilitatorDeadline,
        intervals,
        id,
        () => this._countdownRunToken === runToken,
        markExpired,
      );
    }
    if (this._countdownRunToken !== runToken) return;

    // A dynamically created Arcade card was not part of the initial node list.
    if (createdArcadeInstance) {
      setTimeout(() => {
        this.startFacilitatorCountdown().catch((error) => {
          console.error("Could not initialize Arcade countdown:", error);
        });
      }, 0);
    }
  },
};

export default PopupUIService;
