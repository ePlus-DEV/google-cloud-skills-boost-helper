import ApiClient from "./apiClient";
import SearchService from "./searchService";
import UIComponents from "../components/uiComponents";
import type { SearchPostsParams } from "../types/api";

/**
 * Service to handle lab page functionality
 */
const LabService = {
  /**
   * Use only h2#step1 as the anchor for UI injection
   */
  validateOutlineContainer(): HTMLElement | null {
    return document.querySelector("h2#step1");
  },

  /**
   * Process lab page and add solution button while guarding against stuck loading states.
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

    // Extract search parameters, preferring the combined title + GSP query so
    // non-"Overview" outline headings do not hide the real lab title.
    const queryText = SearchService.extractQueryText();
    const combinedQueryText = SearchService.createCombinedQuery();
    if (import.meta.env.DEV) {
      console.info("[LabService] Query text:", queryText);
      console.info("[LabService] Combined query text:", combinedQueryText);
    }

    const searchQuery = combinedQueryText || queryText;
    if (!searchQuery) {
      if (import.meta.env.DEV) {
        console.info("[LabService] No query text found, exiting");
      }
      return;
    }

    // Show loading button immediately, insert after anchor
    const loadingElement = UIComponents.createLoadingElement();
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
    /**
     * Locate the drawer credential container inside nested shadow DOMs.
     *
     * @returns The credential container element, or null if not yet mounted.
     */
    function getDrawerCredentialContainer(): HTMLElement | null {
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
      } catch (e) {
        if (import.meta.env.DEV) {
          // eslint-disable-next-line no-console
          console.warn("[LabService] getDrawerCredentialContainer threw:", e);
        }
        return null;
      }
    }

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
        const container = getDrawerCredentialContainer();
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
    const interval = setInterval(() => {
      const container = getDrawerCredentialContainer();
      if (container && !container.querySelector(".eplus-drawer-solution")) {
        injectSolutionButton().catch((error) => {
          if (import.meta.env.DEV) {
            console.warn("[LabService] Drawer injection retry failed:", error);
          }
        });
      }
    }, 1500);

    // Clear interval after 30 minutes just to be safe with memory
    setTimeout(() => clearInterval(interval), 30 * 60 * 1000);
  },

  /**
   * Check if current page is a lab page
   */
  isLabPage(): boolean {
    const { href } = window.location;
    return (
      href.startsWith("https://www.skills.google/games/") ||
      href.startsWith("https://www.skills.google/course_templates/") ||
      href.startsWith("https://www.skills.google/focuses/") ||
      href.startsWith("https://www.skills.google/paths/")
    );
  },
};

export default LabService;
