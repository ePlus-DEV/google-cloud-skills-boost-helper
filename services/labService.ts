import ApiClient from "./apiClient";
import SearchService from "./searchService";
import UIComponents from "../components/uiComponents";
import type { SearchPostsParams } from "../types/api";

const SUPPORTED_LAB_HOSTS = new Set(["www.skills.google", "skills.google"]);
const LAB_PATH_PATTERN =
  /^\/(?:games\/[^/]+\/labs\/|course_templates\/[^/]+\/labs\/|focuses\/|paths\/[^/]+\/course_templates\/[^/]+\/labs\/)/;

let activeDrawerInterval: ReturnType<typeof setInterval> | null = null;
let activeDrawerTimeout: ReturnType<typeof setTimeout> | null = null;
let activeProcessedRoute = "";

/**
 * Locate the drawer credential container inside nested Google Skills shadow DOMs.
 *
 * @returns The credential container element, or null when not mounted.
 */
function findDrawerCredentialContainer(): HTMLElement | null {
  try {
    const labHeader = document.querySelector<HTMLElement>(
      "#lab-instructions > div > div.lab-content__renderable-instructions.js-lab-content > ql-lab-header",
    );

    const sideSheet = labHeader?.shadowRoot?.querySelector<HTMLElement>(
      "#lab-sticky-controls > ql-lab-control-side-sheet",
    );

    const container = sideSheet?.shadowRoot?.querySelector<HTMLElement>(
      "ql-drawer-container > ql-drawer > div.content > div.credential-container",
    );

    return container ?? null;
  } catch (error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn("[LabService] findDrawerCredentialContainer threw:", error);
    }
    return null;
  }
}

/**
 * Service to handle lab page functionality
 */
const LabService = {
  /**
   * Clear active drawer polling timers and remove stale injected solution widgets.
   */
  cleanupActiveResources(): void {
    if (activeDrawerInterval !== null) {
      clearInterval(activeDrawerInterval);
      activeDrawerInterval = null;
    }
    if (activeDrawerTimeout !== null) {
      clearTimeout(activeDrawerTimeout);
      activeDrawerTimeout = null;
    }
    document
      .querySelectorAll(".eplus-lab-solution")
      .forEach((existing) => existing.remove());
    findDrawerCredentialContainer()
      ?.querySelectorAll(".eplus-drawer-solution")
      .forEach((existing) => existing.remove());
    activeProcessedRoute = "";
  },

  /**
   * Use only h2#step1 as the anchor for UI injection
   */
  validateOutlineContainer(): HTMLElement | null {
    return document.querySelector("h2#step1");
  },

  /**
   * Process lab page and add solution button while guarding against stuck loading states
   * and duplicate injections across SPA updates.
   */
  async processLabPage(): Promise<void> {
    if (import.meta.env.DEV) {
      console.info("[LabService] Starting processLabPage");
    }
    const anchor = this.validateOutlineContainer();
    if (!anchor) {
      if (import.meta.env.DEV) {
        console.info("[LabService] No valid anchor found");
      }
      return;
    }

    const currentRoute = `${window.location.origin}${window.location.pathname}`;
    if (
      activeProcessedRoute === currentRoute &&
      anchor.nextElementSibling?.classList.contains("eplus-lab-solution")
    ) {
      return;
    }

    // Prefer the clean title + course ID query for solution matching so
    // non-"Overview" outline task names do not dilute title similarity scores.
    const solutionQuery = SearchService.createSolutionMatchQuery();
    const queryText = SearchService.extractQueryText();
    const combinedQueryText = SearchService.createCombinedQuery();
    if (import.meta.env.DEV) {
      console.info("[LabService] Query text:", queryText);
      console.info("[LabService] Combined query text:", combinedQueryText);
    }

    const searchQuery = solutionQuery || combinedQueryText || queryText;
    if (!searchQuery) {
      if (import.meta.env.DEV) {
        console.info("[LabService] No query text found, exiting");
      }
      return;
    }

    // Remove any previous solution/loading widget before injecting a fresh one.
    this.cleanupActiveResources();
    activeProcessedRoute = currentRoute;

    // Show loading button immediately, insert after anchor
    const loadingElement = UIComponents.createLoadingElement();
    loadingElement.classList.add("eplus-lab-solution");
    anchor.insertAdjacentElement("afterend", loadingElement);

    let bestMatchUrl: string | null = null;
    try {
      // Fetch posts data ONCE (no paging)
      if (import.meta.env.DEV) {
        console.info("[LabService] Fetching posts (single fetch)");
      }
      const postsData = await ApiClient.fetchPostsOfPublication({
        publicationId: import.meta.env.WXT_API_KEY,
        query: searchQuery,
      });

      let bestMatchTitle: string | null = null;
      if (postsData && postsData.length > 0) {
        if (import.meta.env.DEV) {
          console.info(`[LabService] Received ${postsData.length} posts`);
        }
        const best = SearchService.findBestMatch(postsData, searchQuery);
        if (best) {
          bestMatchUrl = best.url;
          bestMatchTitle = best.title || null;
          if (import.meta.env.DEV) {
            console.info("[LabService] Found best match URL:", bestMatchUrl);
            console.info(
              "[LabService] Found best match title:",
              bestMatchTitle,
            );
          }
        }
      } else if (import.meta.env.DEV) {
        console.info("[LabService] No posts data received");
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn("[LabService] Error resolving lab solution:", error);
      }
    }

    // Replace loading with actual result even if fetching or matching fails
    const solutionElement =
      await UIComponents.createSolutionElement(bestMatchUrl);
    solutionElement.classList.add("eplus-lab-solution");
    loadingElement.replaceWith(solutionElement);

    if (bestMatchUrl) {
      this.injectSolutionIntoDrawer(bestMatchUrl);
    }
  },

  /**
   * Dynamically injects and maintains the solution button inside the nested shadow DOM drawer.
   *
   * @param bestMatchUrl - Verified solution URL to render inside the drawer.
   */
  injectSolutionIntoDrawer(bestMatchUrl: string): void {
    let isInjecting = false;

    /**
     * Attempt to inject the solution element into the drawer once at a time.
     *
     * @returns True if injection was performed or already present.
     */
    async function injectSolutionButton(): Promise<boolean> {
      if (isInjecting) return false;
      isInjecting = true;
      try {
        const container = findDrawerCredentialContainer();
        if (!container) return false;

        // Avoid duplicates
        if (container.querySelector(".eplus-drawer-solution")) return true;

        // Create a fresh solution element for the drawer
        const drawerSolutionEl =
          await UIComponents.createSolutionElement(bestMatchUrl);
        drawerSolutionEl.classList.add("eplus-drawer-solution");

        // Additional styling for the drawer container
        drawerSolutionEl.style.marginTop = "16px";
        drawerSolutionEl.style.marginBottom = "8px";
        drawerSolutionEl.style.width = "100%";

        if (!container.querySelector(".eplus-drawer-solution")) {
          container.appendChild(drawerSolutionEl);
        }
        return true;
      } finally {
        isInjecting = false;
      }
    }

    // Initial injection attempt
    injectSolutionButton().catch((error) => {
      if (import.meta.env.DEV) {
        console.warn("[LabService] Initial drawer injection failed:", error);
      }
    });

    // Check periodically to handle dynamic setup changes or starting the lab
    if (activeDrawerInterval !== null) {
      clearInterval(activeDrawerInterval);
    }
    if (activeDrawerTimeout !== null) {
      clearTimeout(activeDrawerTimeout);
    }

    const interval = setInterval(() => {
      const container = findDrawerCredentialContainer();
      if (container && !container.querySelector(".eplus-drawer-solution")) {
        injectSolutionButton().catch((error) => {
          if (import.meta.env.DEV) {
            console.warn("[LabService] Drawer injection retry failed:", error);
          }
        });
      }
    }, 1500);
    activeDrawerInterval = interval;

    // Clear interval after 30 minutes just to be safe with memory
    activeDrawerTimeout = setTimeout(
      () => {
        clearInterval(interval);
        if (activeDrawerInterval === interval) {
          activeDrawerInterval = null;
        }
        activeDrawerTimeout = null;
      },
      30 * 60 * 1000,
    );
  },

  /**
   * Check if current page is a supported Skills Boost lab page on www or apex host.
   *
   * @returns True when the current URL matches a supported lab or focus route.
   */
  isLabPage(): boolean {
    try {
      const parsed = new URL(window.location.href);
      return (
        parsed.protocol === "https:" &&
        SUPPORTED_LAB_HOSTS.has(parsed.hostname) &&
        LAB_PATH_PATTERN.test(parsed.pathname)
      );
    } catch {
      return false;
    }
  },
};

export default LabService;
