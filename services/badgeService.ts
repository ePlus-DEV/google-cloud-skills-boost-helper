import type { BadgeData } from "../types";
import PopupUIService from "./popupUIService";
import {
  escapeHtmlContent,
  sanitizeProfileImageUrl,
} from "../utils/domUtils";

/**
 * Service to handle badge rendering and pagination
 */
const BadgeService = {
  currentPage: 1,
  INCREMENT_COUNT: 3,

  /**
   * Render badges with pagination
   */
  renderBadges(badges: BadgeData[]): void {
    const activityElement =
      PopupUIService.querySelector<HTMLDivElement>("#activity-list");
    if (!activityElement) return;

    if (!badges || badges.length === 0) {
      BadgeService.renderNoBadgesMessage(activityElement);
      // Hide load more button when no data
      const loadMoreButton =
        PopupUIService.querySelector<HTMLButtonElement>("#load-more");
      if (loadMoreButton) {
        loadMoreButton.classList.add("hidden");
      }
      // Hide pagination info
      const paginationElement =
        PopupUIService.querySelector<HTMLDivElement>("#pagination-info");
      if (paginationElement) {
        paginationElement.classList.add("hidden");
      }
      return;
    }

    const totalPages = Math.ceil(badges.length / BadgeService.INCREMENT_COUNT);
    BadgeService.currentPage = 1;

    /**
     * Render the current page of badges and update pagination info
     */
    const renderPage = () => {
      activityElement.innerHTML = "";
      const start = 0;
      const end = BadgeService.currentPage * BadgeService.INCREMENT_COUNT;

      for (const badge of badges.slice(start, end)) {
        const badgeElement = BadgeService.createBadgeElement(badge);
        activityElement.appendChild(badgeElement);
      }

      BadgeService.updatePaginationInfo(BadgeService.currentPage, totalPages);
    };

    renderPage();
    BadgeService.setupLoadMoreButton(totalPages, renderPage);
  },

  /**
   * Create a single badge element with sanitized untrusted metadata.
   *
   * @param badge - Badge entry returned by the Arcade API.
   * @returns Constructed badge card element.
   */
  createBadgeElement(badge: BadgeData): HTMLDivElement {
    const badgeContainer = document.createElement("div");
    badgeContainer.className =
      "bg-white/10 backdrop-blur-md rounded-xl p-3 hover:bg-white/20 transition-colors duration-300 relative overflow-hidden group";

    const safeImageUrl = escapeHtmlContent(
      sanitizeProfileImageUrl(badge.imageURL),
    );
    const safeTitle = escapeHtmlContent(badge.title || "");
    const safeDate = escapeHtmlContent(badge.dateEarned || "");
    const safePoints = escapeHtmlContent(String(badge.points ?? 0));
    const safePointsLabel = escapeHtmlContent(
      browser.i18n.getMessage("textPoints"),
    );

    badgeContainer.innerHTML = `
      <div class="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
      <div class="flex justify-between items-center">
        <div class="flex items-center">
          ${
            safeImageUrl
              ? `<img src="${safeImageUrl}" alt="${safeTitle}" class="h-8 w-8 rounded-full border-2 border-white/50" />`
              : `<div class="h-8 w-8 rounded-full border-2 border-white/50 bg-white/20 flex items-center justify-center text-xs font-bold text-white">${escapeHtmlContent(
                  (badge.title || "?").charAt(0).toUpperCase(),
                )}</div>`
          }
          <div class="ml-3">
            <div class="activity-title text-white font-bold">${safeTitle}</div>
            <div class="activity-date text-sm text-gray-300">${safeDate}</div>
          </div>
        </div>
        <div class="activity-points text-sm text-white">${safePoints} ${safePointsLabel}</div>
      </div>
    `;

    return badgeContainer;
  },

  /**
   * Setup load more button functionality
   *
   * @param totalPages - Total available badge pages.
   * @param renderPage - Callback to render the updated page of badges.
   */
  setupLoadMoreButton(totalPages: number, renderPage: () => void): void {
    const loadMoreButton =
      PopupUIService.querySelector<HTMLButtonElement>("#load-more");
    if (!loadMoreButton) return;

    const loadMoreButtonText =
      PopupUIService.querySelector<HTMLButtonElement>("#load-more-text");
    if (loadMoreButtonText) {
      loadMoreButtonText.textContent = browser.i18n.getMessage("labelLoadMore");
    }

    // Remove existing listeners
    const newButton = loadMoreButton.cloneNode(true) as HTMLButtonElement;
    loadMoreButton.parentNode?.replaceChild(newButton, loadMoreButton);

    if (BadgeService.currentPage >= totalPages) {
      newButton.classList.add("hidden");
      return;
    }

    newButton.classList.remove("hidden");
    newButton.addEventListener("click", () => {
      if (BadgeService.currentPage < totalPages) {
        BadgeService.currentPage++;
        renderPage();
      }
      if (BadgeService.currentPage >= totalPages) {
        newButton.classList.add("hidden");
      }
    });
  },

  /**
   * Render no badges message
   */
  renderNoBadgesMessage(activityElement: HTMLDivElement): void {
    activityElement.innerHTML = `
      <div class="text-center bg-gradient-to-r from-gray-800 via-gray-900 to-black py-4 px-6 rounded-xl shadow-sm">
        <span class="text-gray-400 font-medium">${browser.i18n.getMessage(
          "messageNoDataAvailable",
        )}</span>
      </div>
    `;
  },

  /**
   * Update pagination information
   */
  updatePaginationInfo(currentPage: number, totalPages: number): void {
    const paginationElement =
      PopupUIService.querySelector<HTMLDivElement>("#pagination-info");
    if (paginationElement) {
      paginationElement.textContent = `${browser.i18n.getMessage(
        "labelPage",
      )} ${currentPage}/${totalPages}`;
      paginationElement.classList.remove("hidden");
    }
  },
};

export default BadgeService;
