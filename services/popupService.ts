import ArcadeApiService from "./arcadeApiService";
import StorageService from "./storageService";
import AccountService from "./accountService";
import PopupUIService from "./popupUIService";
import BadgeService from "./badgeService";
import MarkdownService from "./markdownService";
import { MARKDOWN_CONFIG } from "../utils/config";
import type { Account, ArcadeData } from "../types";
import sendRuntimeMessage from "./runtimeMessage";
import {
  setSelectedArcadeSeason,
  loadArcadeSeasonSnapshot,
  saveArcadeSeasonSnapshot,
  belongsToSeason,
  getQueryableArcadeSeasons,
} from "../utils/arcadeSeasonStorage";
import {
  defaultSeason,
  popupSeason,
  popupHistoryEnabled,
} from "../utils/popupSeason";

import { escapeHtmlContent, sanitizeProfileImageUrl } from "../utils/domUtils";
import {
  resetFacilitatorRulesToFallback,
  syncFacilitatorRulesFromApi,
} from "./facilitatorService";

/**
 * Reject partial or malformed scores before they replace an existing snapshot.
 * @param data - Hub score or legacy account snapshot.
 * @returns Whether the score and optional badge list are usable by the popup.
 */
function isUsablePopupScore(data: ArcadeData): boolean {
  const total = data.arcadePoints?.totalPoints ?? data.totalArcadePoints;
  return (
    typeof total === "number" &&
    Number.isFinite(total) &&
    total >= 0 &&
    (!data.season ||
      (typeof data.season.id === "string" && Boolean(data.season.id.trim()))) &&
    (data.badges == null || Array.isArray(data.badges))
  );
}

const PopupService = {
  profileUrl: "",
  currentAccount: null as Account | null,
  SPINNER_CLASS: "animate-spin",
  seasonRefreshVersion: 0,
  pendingScoreWrite: Promise.resolve(),
  loadingRefresh: 0,

  /**
   * Initialize popup migration, account selector, cached snapshot rendering, and listeners.
   */
  async initialize(): Promise<void> {
    // Initialize migration first
    await StorageService.initializeMigration();

    // Load account list first without blocking popup hydration on remote Markdown fetches.
    await this.initializeAccountManagement();
    this.initializeMarkdown().catch((error) => {
      console.debug("Popup markdown initialization skipped:", error);
    });

    // Load current account and data
    this.currentAccount = await AccountService.getActiveAccount();
    this.profileUrl = await StorageService.getProfileUrl();
    await this.initializeSeasonStatus();

    // Load existing data
    const latestData = this.currentAccount
      ? this.currentAccount.arcadeData
      : await StorageService.getArcadeData();
    const arcadeData = this.profileUrl
      ? await this.validSnapshot(this.profileUrl, latestData)
      : null;

    if (!this.profileUrl && !this.currentAccount) {
      this.showAuthScreen();
    } else if (arcadeData) {
      // Ensure lastUpdated is set for existing data
      if (!arcadeData.lastUpdated) {
        arcadeData.lastUpdated = new Date().toISOString();
      }
      if (!syncFacilitatorRulesFromApi(arcadeData.facilitator)) {
        resetFacilitatorRulesToFallback();
      }
      const displayName = this.currentAccount
        ? this.createAccountDisplayText(this.currentAccount)
        : undefined;
      await PopupUIService.updateMainUI(
        arcadeData,
        Boolean(this.currentAccount?.facilitatorProgram),
        displayName,
      );
      BadgeService.renderBadges(arcadeData.badges || []);
    } else {
      // Profile URL exists but no data - show loading state and try to fetch
      PopupUIService.showLoadingState();
      // Update milestone section even without arcade data
      await PopupUIService.updateMilestoneSection();
      this.refreshData().catch((error) => {
        console.debug("Initial arcade data refresh failed:", error);
      });
    }

    this.setupEventListeners();
  },

  /** The popup always uses Hub's default season; history is viewed on Web. */
  registry: null as ReturnType<typeof getQueryableArcadeSeasons> | null,

  /**
   * Resolve a cached snapshot that is verified against the Hub default season.
   *
   * @param url - Profile URL the snapshot belongs to.
   * @param latest - Most recently saved snapshot, when available.
   * @returns The verified cached snapshot, or null when none matches the default season.
   */
  async validSnapshot(
    url: string,
    latest?: ArcadeData | null,
  ): Promise<ArcadeData | null> {
    const options = await (this.registry ?? getQueryableArcadeSeasons()).catch(
      () => [],
    );
    const id = defaultSeason(options)?.id;
    if (!id) return null;
    if (latest && isUsablePopupScore(latest) && belongsToSeason(latest, id))
      return latest;
    const snapshot = await loadArcadeSeasonSnapshot(url, id).catch(() => null);
    return snapshot && isUsablePopupScore(snapshot) ? snapshot : null;
  },

  /**
   * Clear any legacy pinned season and reveal the automatic-season history status when enabled.
   */
  async initializeSeasonStatus(): Promise<void> {
    // Previous extension versions allowed pinned seasons. Remove that preference
    // so upgrades always follow the Hub-selected current/latest queryable season.
    const version = this.seasonRefreshVersion;
    await setSelectedArcadeSeason("").catch((error) =>
      console.debug("Season preference cleanup failed", error),
    );
    if (version !== this.seasonRefreshVersion) return;
    this.registry = getQueryableArcadeSeasons().catch(() => []);
    const currentLabel = document.querySelector<HTMLElement>(
      "#popup-arcade-season-current",
    );
    const panel = document.querySelector<HTMLElement>(
      "#popup-arcade-season-panel",
    );
    if (!panel || !currentLabel) return;
    const registry = this.registry;
    panel.hidden = true;
    currentLabel.textContent = "";
    this.registry
      .then(async (options) => {
        const latest = popupSeason(options);
        if (!latest || !panel.isConnected) return;
        const firebase = (await import("./firebaseService")).default;
        if (!firebase.isInitialized()) await firebase.initialize();
        const enabled = await popupHistoryEnabled((key) =>
          firebase.historyFlag(key),
        );
        if (!enabled || !panel.isConnected || this.registry !== registry)
          return;
        currentLabel.textContent = `Automatic · ${latest.name}`;
        panel.hidden = false;
      })
      .catch(() => {
        // History stays hidden if the registry or remote flags cannot be read.
      });
  },

  /**
   * Initialize account management in popup
   */
  async initializeAccountManagement(): Promise<void> {
    await this.loadPopupAccounts();
    this.setupAccountSelectorEvents();
  },

  /**
   * Load accounts into popup selector
   */
  async loadPopupAccounts(): Promise<void> {
    const accountList = document.getElementById("account-list");
    const accountCount = document.getElementById("account-count");
    if (!accountList) return;

    // Clear existing options
    accountList.innerHTML = "";

    const [accounts, activeAccount] = await Promise.all([
      AccountService.getAllAccounts(),
      AccountService.getActiveAccount(),
    ]);

    // Update account count if present
    if (accountCount) {
      accountCount.textContent = accounts.length.toString();
    }

    for (const account of accounts) {
      const displayText = this.createAccountDisplayText(account);
      const userDetail = account.arcadeData?.userDetails
        ? AccountService.extractUserDetails(account.arcadeData)
        : null;
      const profileImage = userDetail?.profileImage;
      const isActive = Boolean(
        activeAccount && account.id === activeAccount.id,
      );

      const accountItem = this.createAccountItem(
        account,
        displayText,
        profileImage,
        isActive,
      );

      accountItem.addEventListener("click", () => {
        if (!isActive) {
          this.switchAccount(account.id);
          this.hideAccountDropdown();
        }
      });

      accountList.appendChild(accountItem);
    }

    if (activeAccount) {
      this.updatePopupAccountInfo(activeAccount);
      this.updateUserNameFromAccount(activeAccount);
    }
  },

  /**
   * Create display text for an account with priority: nickname > userName from arcadeData > account name
   */
  createAccountDisplayText(account: Account): string {
    let displayText = account.nickname;

    if (!displayText && account.arcadeData?.userDetails) {
      const userDetail = AccountService.extractUserDetails(account.arcadeData);
      displayText = userDetail?.userName;
    }

    if (!displayText) {
      displayText = account.name;
    }

    return displayText;
  },

  /**
   * Create avatar HTML string given display text and optional profile image
   *
   * @param displayText - Fallback label for initial avatar and image alt text.
   * @param profileImage - Candidate avatar image URL.
   * @returns Sanitized avatar HTML markup.
   */
  createAvatarHTML(displayText: string, profileImage?: string | null): string {
    const safeDisplayText = escapeHtmlContent(displayText);
    const safeInitial = escapeHtmlContent(displayText.charAt(0).toUpperCase());
    const safeProfileImage = sanitizeProfileImageUrl(profileImage);

    if (safeProfileImage) {
      return `<img src="${escapeHtmlContent(safeProfileImage)}" alt="${safeDisplayText}" class="w-6 h-6 rounded-full object-cover mr-2 flex-shrink-0" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
         <div class="w-6 h-6 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0" style="display: none;">
           ${safeInitial}
         </div>`;
    }

    return `<div class="w-6 h-6 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0">
           ${safeInitial}
         </div>`;
  },

  /**
   * Create account item element for the dropdown
   *
   * @param account - Account record to render.
   * @param displayText - Resolved label prioritizing nickname.
   * @param profileImage - Optional avatar URL.
   * @param isActive - Whether this account is currently active.
   * @returns Dropdown option element.
   */
  createAccountItem(
    account: Account,
    displayText: string,
    profileImage: string | undefined | null,
    isActive: boolean,
  ): HTMLElement {
    const accountItem = document.createElement("div");
    accountItem.className =
      "px-3 py-2 hover:bg-purple-600/25 cursor-pointer transition-all duration-200 flex items-center justify-between group border-b border-white/10 last:border-b-0";
    accountItem.dataset.accountId = account.id;

    const avatarHTML = this.createAvatarHTML(displayText, profileImage);

    accountItem.innerHTML = `
      <div class="flex items-center flex-1 min-w-0">
        ${avatarHTML}
        <div class="min-w-0 flex-1">
          <div class="text-white/95 text-sm font-medium truncate">${escapeHtmlContent(displayText)}</div>
          ${
            account.name !== displayText
              ? `<div class="text-white/70 text-xs truncate">${escapeHtmlContent(account.name)}</div>`
              : ""
          }
        </div>
      </div>
      <div class="flex items-center">
        ${
          isActive
            ? '<div class="active-badge bg-green-500/80 text-white text-xs font-semibold px-2 py-0.5 rounded flex items-center"><i class="fa-solid fa-check mr-1"></i><span data-i18n="statusActive">Active</span></div>'
            : '<i class="fa-solid fa-arrow-right text-white/60 text-sm opacity-0 group-hover:opacity-100 transition-opacity"></i>'
        }
      </div>
    `;

    if (isActive) {
      accountItem.classList.add(
        "bg-purple-700/30",
        "border-l-2",
        "border-purple-400",
      );
    }

    return accountItem;
  },

  /**
   * Update popup account info display
   */
  updatePopupAccountInfo(account: Account): void {
    const infoContainer = document.getElementById("popup-current-account-info");
    const accountUrl = document.getElementById("popup-account-url");

    if (!infoContainer || !accountUrl) return;

    infoContainer.classList.remove("hidden");
    accountUrl.textContent = account.profileUrl;
  },

  /**
   * Setup account selector events
   */
  setupAccountSelectorEvents(): void {
    // Account switcher button
    const accountSwitcherBtn = document.getElementById("account-switcher-btn");
    const accountDropdown = document.getElementById("account-dropdown");

    if (accountSwitcherBtn && accountDropdown) {
      accountSwitcherBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.toggleAccountDropdown();
      });

      // Close dropdown when clicking outside
      document.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        if (
          !accountSwitcherBtn.contains(target) &&
          !accountDropdown.contains(target)
        ) {
          this.hideAccountDropdown();
        }
      });
    }

    // Copy profile URL handling is centralized in popup entrypoint main.tsx
    // to avoid duplicated listeners and inconsistent UI feedback.
  },

  /**
   * Toggle account dropdown visibility
   */
  toggleAccountDropdown(): void {
    const dropdown = document.getElementById("account-dropdown");
    if (!dropdown) return;

    if (dropdown.classList.contains("hidden")) {
      dropdown.classList.remove("hidden");
      // Focus on dropdown for better accessibility
      dropdown.focus();
    } else {
      dropdown.classList.add("hidden");
    }
  },

  /**
   * Hide account dropdown
   */
  hideAccountDropdown(): void {
    const dropdown = document.getElementById("account-dropdown");
    if (dropdown && !dropdown.classList.contains("hidden")) {
      dropdown.classList.add("hidden");
    }
  },

  /**
   * Update user name display from account data
   */
  updateUserNameFromAccount(account: Account): void {
    const userNameElement = document.getElementById("user-name");
    if (userNameElement) {
      // Priority: nickname > userName from arcadeData > account name
      let displayName = account.nickname;

      if (!displayName && account.arcadeData?.userDetails) {
        const userDetail = AccountService.extractUserDetails(
          account.arcadeData,
        );
        displayName = userDetail?.userName;
      }

      if (!displayName) {
        displayName = account.name;
      }

      // Add transition effect when changing name
      userNameElement.style.transform = "scale(0.95)";
      userNameElement.style.opacity = "0.7";

      setTimeout(() => {
        userNameElement.textContent = displayName || "Anonymous";
        userNameElement.title = `Account: ${account.name}${
          account.nickname ? ` (${account.nickname})` : ""
        }`;

        // Restore normal appearance with animation
        userNameElement.style.transform = "scale(1)";
        userNameElement.style.opacity = "1";
      }, 150);
    }
  },

  /**
   * Switch to a different account and refresh popup UI and badge state.
   *
   * @param accountId - Target account identifier to activate.
   */
  async switchAccount(accountId: string): Promise<void> {
    const success = await AccountService.setActiveAccount(accountId);
    if (success) {
      const account = await AccountService.getAccountById(accountId);
      if (account) {
        const version = ++this.seasonRefreshVersion;
        this.currentAccount = account;
        this.profileUrl = account.profileUrl;
        this.updatePopupAccountInfo(account);

        // Update the user name immediately with account data
        this.updateUserNameFromAccount(account);

        // Reload account list to update active status
        await this.loadPopupAccounts();

        // Render only this account's selected season. Never reuse another
        // season's most recent default snapshot when switching accounts.
        if (version !== this.seasonRefreshVersion) return;
        PopupUIService.showLoadingState();
        await this.initializeSeasonStatus();
        const seasonData = await this.validSnapshot(
          account.profileUrl,
          account.arcadeData,
        );
        if (
          version !== this.seasonRefreshVersion ||
          this.currentAccount?.id !== account.id
        )
          return;
        if (seasonData) {
          if (!syncFacilitatorRulesFromApi(seasonData.facilitator)) {
            resetFacilitatorRulesToFallback();
          }
          await PopupUIService.updateMainUI(
            seasonData,
            Boolean(account.facilitatorProgram),
            this.createAccountDisplayText(account),
          );
          if (version !== this.seasonRefreshVersion) return;
          BadgeService.renderBadges(seasonData.badges || []);
        } else {
          PopupUIService.showLoadingState();
          await this.refreshData();
        }

        // Request background to refresh the toolbar badge for the newly active account
        try {
          await sendRuntimeMessage({ type: "refreshBadge" });
        } catch (err) {
          console.debug(
            "Failed to request badge refresh after account switch:",
            err,
          );
        }

        // Always update milestone section when switching accounts
        await PopupUIService.updateMilestoneSection();
      }
    }
  },

  /**
   * Show authentication screen
   */
  showAuthScreen(): void {
    PopupUIService.updateElementText(
      "#settings-message",
      browser.i18n.getMessage("textPleaseSetUpTheSettings"),
    );
    PopupUIService.querySelector("#popup-content")?.classList.add("blur-sm");
    PopupUIService.querySelector("#auth-screen")?.classList.remove("invisible");
  },

  /**
   * Refresh arcade data
   */
  /**
   * Persist a default-season refresh for its original account.
   * @param targetAccountId - Original account or null for standalone storage.
   * @param refreshedData - Validated score snapshot.
   * @param isCurrentRefresh - Check whether to refresh the visible badge.
   * @returns Resolves after persistence and any badge refresh.
   */
  async persistDefaultScore(
    targetAccountId: string | null,
    refreshedData: ArcadeData,
    isCurrentRefresh: () => boolean,
  ): Promise<void> {
    if (!targetAccountId) {
      if (
        !isCurrentRefresh() ||
        (await AccountService.getActiveAccount()) ||
        !isCurrentRefresh()
      )
        return;
      await StorageService.saveArcadeData(refreshedData);
      return;
    }
    // Persist specifically to the account that initiated the fetch to prevent
    // cross-account corruption if the user switched accounts mid-request.
    await AccountService.updateAccountArcadeData(
      targetAccountId,
      refreshedData,
    );
    if (isCurrentRefresh()) {
      if (this.currentAccount) {
        this.currentAccount.arcadeData = refreshedData;
      }
      await StorageService.refreshBadgeForActiveAccount().catch((error) =>
        console.debug("Toolbar refresh failed", error),
      );
    }
  },

  /**
   * Update the visible score and badges.
   * @param refreshedData - Season-verified score.
   * @returns Resolves when the popup is updated.
   */
  async renderRefreshedScore(refreshedData: ArcadeData): Promise<void> {
    const version = this.seasonRefreshVersion;
    try {
      if (!syncFacilitatorRulesFromApi(refreshedData.facilitator))
        resetFacilitatorRulesToFallback();
    } catch (error) {
      console.debug("Optional facilitator rules unavailable", error);
    }
    const displayName = this.currentAccount
      ? this.createAccountDisplayText(this.currentAccount)
      : undefined;
    await PopupUIService.updateMainUI(
      refreshedData,
      Boolean(this.currentAccount?.facilitatorProgram),
      displayName,
    );
    if (version === this.seasonRefreshVersion)
      BadgeService.renderBadges(refreshedData.badges || []);
  },

  /**
   * Refresh arcade data for the account active when the request started.
   */
  async refreshData(): Promise<void> {
    if (!this.profileUrl) {
      return;
    }

    const targetAccountId = this.currentAccount?.id ?? null;
    const requestProfileUrl = this.profileUrl;
    const refreshVersion = ++this.seasonRefreshVersion;
    /** @returns Whether this request still belongs to the visible account and season. */
    const isCurrentRefresh = () =>
      (this.currentAccount?.id ?? null) === targetAccountId &&
      this.profileUrl === requestProfileUrl &&
      this.seasonRefreshVersion === refreshVersion;
    const originalAccount = this.currentAccount;
    this.loadingRefresh = refreshVersion;
    /**
     * Restore the season-verified cached snapshot when this refresh is still current.
     */
    const restoreCachedSnapshotFallback = async () => {
      const lastSaved = originalAccount
        ? originalAccount.arcadeData
        : await StorageService.getArcadeData();
      const snapshot = await this.validSnapshot(requestProfileUrl, lastSaved);
      if (isCurrentRefresh()) {
        await this.restoreCachedDataOrShowError(snapshot);
      }
    };

    const refreshButtons = document.querySelectorAll(
      ".refresh-button",
    ) as NodeListOf<HTMLButtonElement>;
    const refreshIcons = document.querySelectorAll(
      ".refresh-icon",
    ) as NodeListOf<HTMLElement>;

    // Show loading state
    PopupUIService.toggleClass(refreshIcons, this.SPINNER_CLASS, true);
    PopupUIService.toggleButtonState(refreshButtons, true);
    // Show subtle skeleton placeholders next to numeric fields
    PopupUIService.showNumbersSkeleton();

    try {
      // Validate against Hub after the score returns, including requests spanning a rollover.
      const arcadeData = await ArcadeApiService.fetchArcadeData(
        requestProfileUrl,
        undefined,
        false,
      ).catch((error) => {
        console.debug("Score request failed", error);
        return null;
      });
      if (refreshVersion !== this.seasonRefreshVersion) return;
      await this.initializeSeasonStatus();
      const expected = defaultSeason((await this.registry) ?? [])?.id;
      if (refreshVersion !== this.seasonRefreshVersion) return;
      if (
        !expected ||
        !arcadeData ||
        !isUsablePopupScore(arcadeData) ||
        !belongsToSeason(arcadeData, expected)
      ) {
        if (isCurrentRefresh()) await restoreCachedSnapshotFallback();
        return;
      }
      const refreshedData = {
        ...arcadeData,
        lastUpdated: new Date().toISOString(),
      };
      const write = this.pendingScoreWrite.then(async () => {
        if (refreshVersion !== this.seasonRefreshVersion) return;
        await saveArcadeSeasonSnapshot(requestProfileUrl, refreshedData).catch(
          (error) => console.debug("Optional season snapshot failed", error),
        );
        if (refreshVersion !== this.seasonRefreshVersion) return;
        await this.persistDefaultScore(
          targetAccountId,
          refreshedData,
          isCurrentRefresh,
        );
      });
      this.pendingScoreWrite = write.catch((error) =>
        console.debug("Account storage failed", error),
      );
      await this.pendingScoreWrite;
      if (isCurrentRefresh()) {
        await this.renderRefreshedScore(refreshedData);
      }
    } catch (error) {
      console.debug("Failed to refresh arcade data:", error);
      const isSameActiveAccount = isCurrentRefresh();
      if (isSameActiveAccount) {
        await restoreCachedSnapshotFallback().catch((restoreError) => {
          console.debug("Failed to restore cached arcade data:", restoreError);
          PopupUIService.showErrorState();
        });
      }
    } finally {
      if (this.loadingRefresh === refreshVersion) {
        PopupUIService.toggleClass(refreshIcons, this.SPINNER_CLASS, false);
        PopupUIService.toggleButtonState(refreshButtons, false);
        PopupUIService.hideNumbersSkeleton();
      }
    }
  },

  /**
   * Restore cached Arcade data into the popup UI or display an error state.
   *
   * @param cachedArcadeData - Previously stored Arcade snapshot when available.
   */
  async restoreCachedDataOrShowError(
    cachedArcadeData: ArcadeData | null,
  ): Promise<void> {
    const version = this.seasonRefreshVersion;
    if (!cachedArcadeData) {
      BadgeService.renderBadges([]);
      PopupUIService.showErrorState();
      return;
    }

    try {
      if (!syncFacilitatorRulesFromApi(cachedArcadeData.facilitator)) {
        resetFacilitatorRulesToFallback();
      }
      const displayName = this.currentAccount
        ? this.createAccountDisplayText(this.currentAccount)
        : undefined;
      await PopupUIService.updateMainUI(
        cachedArcadeData,
        Boolean(this.currentAccount?.facilitatorProgram),
        displayName,
      );
      if (version === this.seasonRefreshVersion)
        BadgeService.renderBadges(cachedArcadeData.badges || []);
    } catch {
      if (version === this.seasonRefreshVersion)
        PopupUIService.showErrorState();
    }
  },

  /**
   * Setup event listeners
   */
  setupEventListeners(): void {
    // Refresh buttons
    for (const button of document.querySelectorAll(
      ".refresh-button",
    ) as NodeListOf<HTMLButtonElement>) {
      button.addEventListener("click", () => this.refreshData());
    }

    // Settings buttons
    for (const button of document.querySelectorAll(
      ".settings-button",
    ) as NodeListOf<HTMLButtonElement>) {
      button.addEventListener("click", () => {
        window.open(browser.runtime.getURL("/options.html"), "_blank");
      });
    }

    // Announcement toggle
    const announcementToggle = document.getElementById("announcement-toggle");
    if (announcementToggle) {
      announcementToggle.addEventListener("click", () =>
        this.toggleAnnouncement(),
      );
    }
  },

  /**
   * Toggle announcement visibility
   */
  toggleAnnouncement(): void {
    const container = document.getElementById("popup-markdown-container");
    const chevron = document.getElementById("announcement-chevron");

    if (container && chevron) {
      const isHidden = container.classList.contains("hidden");

      if (isHidden) {
        container.classList.remove("hidden");
        chevron.style.transform = "rotate(180deg)";
      } else {
        container.classList.add("hidden");
        chevron.style.transform = "rotate(0deg)";
      }
    }
  },

  /**
   * Update profile URL (called from external sources)
   */
  updateProfileUrl(url: string): void {
    this.profileUrl = url;
  },

  /**
   * Get current profile URL
   */
  getProfileUrl(): string {
    return this.profileUrl;
  },

  /**
   * Initialize markdown service and load announcement content
   */
  async initializeMarkdown(): Promise<void> {
    // Initialize markdown parser
    MarkdownService.initialize(MARKDOWN_CONFIG.PARSER_OPTIONS);

    // Load markdown content into popup container
    await MarkdownService.loadAndRender(
      MARKDOWN_CONFIG.ANNOUNCEMENT_URL,
      "popup-markdown-container",
      ".prose",
    );
  },
};

export default PopupService;
