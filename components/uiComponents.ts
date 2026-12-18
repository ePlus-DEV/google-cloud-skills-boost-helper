/**
 * UI Components for the extension
 */

import StorageService from "../services/storageService";
import SearchService from "../services/searchService";
import { addSolutionUtmParams } from "../utils/trackingUrl";
import { escapeHtmlContent } from "../utils/domUtils";

const TELEGRAM_SUPPORT_URL = "https://t.me/eplus_google";

let latestSearchEnabled = true;
let latestEplusEnabled = true;
let latestPreferredEngine = "google";
let activeClipboardTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Apply consistent rounded pill flex styling to injected `ql-button` controls.
 *
 * @param buttonElement - Target button element or null when absent.
 */
function applyButtonPillStyle(buttonElement: Element | null): void {
  if (!(buttonElement instanceof HTMLElement)) return;
  buttonElement.style.cssText +=
    ";display:inline-flex;align-items:center;gap:6px;padding:3px 3px;border-radius:999px;box-sizing:border-box";
}

/**
 * Update visibility of fallback search buttons inside a root container based on
 * the current main search and ePlus search preferences.
 *
 * @param root - Document, ShadowRoot, or element containing search controls.
 * @param searchEnabled - Whether general fallback search controls are enabled.
 * @param eplusEnabled - Whether the ePlus search button is enabled.
 */
function applySearchControlsVisibility(
  root: ParentNode,
  searchEnabled: boolean,
  eplusEnabled: boolean,
): void {
  root
    .querySelectorAll<HTMLElement>(
      "#configured-search-btn, #youtube-search-btn",
    )
    .forEach((button) => {
      button.removeAttribute("disabled");
      button.style.opacity = "";
      button.style.pointerEvents = searchEnabled ? "auto" : "none";
      button.style.cursor = searchEnabled ? "pointer" : "default";
      button.style.filter = "";
      button.style.display = searchEnabled ? "inline-flex" : "none";
    });

  root.querySelectorAll<HTMLElement>("#eplus-search-btn").forEach((button) => {
    const showEplusButton = searchEnabled && eplusEnabled;
    button.removeAttribute("disabled");
    button.style.opacity = "";
    button.style.pointerEvents = showEplusButton ? "auto" : "none";
    button.style.cursor = showEplusButton ? "pointer" : "default";
    button.style.filter = "";
    button.style.display = showEplusButton ? "inline-flex" : "none";
  });
}

/**
 * Collect the light document and all accessible open Shadow Roots so runtime
 * setting updates reach controls mounted inside nested drawers as well.
 *
 * @returns Array containing `document` and discovered open Shadow Roots.
 */
function collectOpenSearchRoots(): ParentNode[] {
  const roots: ParentNode[] = [document];
  const visited = new Set<ShadowRoot>();

  /**
   * Traverse elements under a root to locate nested open Shadow Roots.
   *
   * @param currentRoot - Document or ShadowRoot to scan.
   */
  const collectNestedRoots = (currentRoot: ParentNode): void => {
    currentRoot.querySelectorAll("*").forEach((element) => {
      try {
        const shadowRoot = element.shadowRoot;
        if (!shadowRoot || visited.has(shadowRoot)) return;
        visited.add(shadowRoot);
        roots.push(shadowRoot);
        collectNestedRoots(shadowRoot);
      } catch {
        // Ignore inaccessible shadow roots.
      }
    });
  };

  collectNestedRoots(document);
  return roots;
}

/**
 * Return a localized label for a search engine, falling back to '<Engine> Search'.
 */
function getEngineLabel(engine: string): string {
  const keyMap = {
    google: "labGoogleSearch",
    bing: "labBingSearch",
    yandex: "labYandexSearch",
    brave: "labBraveSearch",
    duckduckgo: "labDuckDuckGoSearch",
    baidu: "labBaiduSearch",
    yahoo: "labYahooSearch",
    coccoc: "labCoccocSearch",
  } as const;

  if (engine in keyMap) {
    const key = keyMap[engine as keyof typeof keyMap];
    const msg = browser.i18n.getMessage(key);
    if (msg) return msg;
  }

  const searchWord = browser.i18n.getMessage("labelSearch") || "Search";
  // Capitalize engine name for fallback
  const name = engine.charAt(0).toUpperCase() + engine.slice(1);
  return `${name} ${searchWord}`;
}

const UIComponents = {
  /**
   * Create a loading button element shown while searching.
   *
   * @returns Constructed loading infobox container.
   */
  createLoadingElement(): HTMLDivElement {
    const el = document.createElement("div");
    Object.assign(el.style, {
      padding: "10px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    });
    el.innerHTML = `
      <ql-infobox>
        <ql-button icon="psychology" disabled>
          ${escapeHtmlContent(browser.i18n.getMessage("labThinking"))}
        </ql-button>
      </ql-infobox>
    `;
    return el;
  },

  /**
   * Create a solution or fallback search toolbar element with immediate listeners.
   *
   * @param url - Matched solution URL, or null when falling back to search actions.
   * @returns Constructed DOM container ready for insertion into light or shadow DOM.
   */
  async createSolutionElement(url: string | null): Promise<HTMLDivElement> {
    const solutionElement = document.createElement("div");
    Object.assign(solutionElement.style, {
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    });

    if (url) {
      const safeUrl = addSolutionUtmParams(url);

      if (safeUrl) {
        const safeSolutionTitle = escapeHtmlContent(
          browser.i18n.getMessage("labSolutionTitle"),
        );
        const safeSolutionLabel = escapeHtmlContent(
          browser.i18n.getMessage("labSolutionButton"),
        );
        const safeSupportTitle = escapeHtmlContent(
          browser.i18n.getMessage("labSupportTitle"),
        );
        const safeSupportLabel = escapeHtmlContent(
          browser.i18n.getMessage("labSupportButton"),
        );

        solutionElement.innerHTML = `
          <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap; row-gap:6px;">
            <ql-infobox style="display:flex; gap:6px; flex-wrap:wrap; row-gap:6px;">
              <ql-button id="lab-solution-btn" icon="check" type="button" title="${safeSolutionTitle}" data-aria-label="${safeSolutionTitle}">
                ${safeSolutionLabel}
              </ql-button>
              <ql-button id="telegram-support-btn" icon="help" type="button" outlined target="_blank" rel="noopener noreferrer" href="${TELEGRAM_SUPPORT_URL}" title="${safeSupportTitle}" data-aria-label="${safeSupportTitle}">
                ${safeSupportLabel}
              </ql-button>
            </ql-infobox>
          </div>
        `;

        const solBtn = solutionElement.querySelector("#lab-solution-btn");
        const telegramBtn = solutionElement.querySelector(
          "#telegram-support-btn",
        );

        applyButtonPillStyle(solBtn);
        applyButtonPillStyle(telegramBtn);

        solBtn?.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          window.open(safeUrl, "_blank", "noopener,noreferrer");
        });

        telegramBtn?.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          window.open(TELEGRAM_SUPPORT_URL, "_blank", "noopener,noreferrer");
        });
      } else {
        // If URL is invalid, show fallback label safely
        solutionElement.textContent = browser.i18n.getMessage("labNoSolution");
      }
    } else {
      const [isSearchEnabled, showEplus, preferredEngine] = await Promise.all([
        StorageService.isSearchFeatureEnabled(),
        StorageService.isEplusSearchEnabled(),
        StorageService.getPreferredSearchEngine(),
      ]);

      latestSearchEnabled = isSearchEnabled;
      latestEplusEnabled = showEplus;
      latestPreferredEngine = preferredEngine || "google";

      const safeNoSolutionLabel = escapeHtmlContent(
        browser.i18n.getMessage("labNoSolution"),
      );
      const safeEngineLabel = escapeHtmlContent(
        getEngineLabel(latestPreferredEngine),
      );
      const safeEplusLabel = escapeHtmlContent(
        browser.i18n.getMessage("labEplusSearch"),
      );
      const safeYoutubeLabel = escapeHtmlContent(
        browser.i18n.getMessage("labYouTube"),
      );
      const safeSupportTitle = escapeHtmlContent(
        browser.i18n.getMessage("labSupportTitle"),
      );
      const safeSupportLabel = escapeHtmlContent(
        browser.i18n.getMessage("labSupportButton"),
      );

      // Always render all search buttons so live option toggles can reveal or hide
      // them without requiring a page reload.
      solutionElement.innerHTML = `
        <div class="eplus-no-solution-box" style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap; row-gap:6px;">
          <ql-infobox style="display:flex; gap:6px; flex-wrap:wrap; row-gap:6px;">
            <ql-button icon="close" disabled>
              ${safeNoSolutionLabel}
            </ql-button>
            <ql-button
              icon="search"
              type="button"
              id="configured-search-btn"
            >
              ${safeEngineLabel}
            </ql-button>
            <ql-button
              icon="search"
              type="button"
              title="${safeEplusLabel}"
              data-aria-label="${safeEplusLabel}"
              id="eplus-search-btn"
            >
              ${safeEplusLabel}
            </ql-button>
            <ql-button
              icon="video_library"
              type="button"
              title="${safeYoutubeLabel}"
              data-aria-label="${safeYoutubeLabel}"
              id="youtube-search-btn"
            >
              ${safeYoutubeLabel}
            </ql-button>
            <ql-button
              icon="help"
              type="button"
              outlined=""
              target="_blank"
              rel="noopener noreferrer"
              href="${TELEGRAM_SUPPORT_URL}"
              title="${safeSupportTitle}"
              data-aria-label="${safeSupportTitle}"
              id="telegram-support-btn"
            >
              ${safeSupportLabel}
            </ql-button>
          </ql-infobox>
        </div>
      `;

      const eplusBtn = solutionElement.querySelector("#eplus-search-btn");
      const configuredBtn = solutionElement.querySelector(
        "#configured-search-btn",
      );
      const youtubeBtn = solutionElement.querySelector("#youtube-search-btn");
      const telegramBtn = solutionElement.querySelector(
        "#telegram-support-btn",
      );

      [eplusBtn, configuredBtn, youtubeBtn, telegramBtn].forEach((button) => {
        applyButtonPillStyle(button);
      });

      eplusBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        UIComponents.searchOnEplus();
      });

      configuredBtn?.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const engine =
          (await StorageService.getPreferredSearchEngine()) ||
          latestPreferredEngine ||
          "google";
        UIComponents.searchOnEngine(engine);
      });

      youtubeBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        UIComponents.searchOnYouTube();
      });

      telegramBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        window.open(TELEGRAM_SUPPORT_URL, "_blank", "noopener,noreferrer");
      });

      applySearchControlsVisibility(
        solutionElement,
        isSearchEnabled,
        showEplus,
      );
    }

    return solutionElement;
  },

  /**
   * Search the current lab on ePlus.dev
   */
  searchOnEplus(): void {
    const combined = SearchService.createCombinedQuery();
    const encodedQuery = encodeURIComponent(
      combined || "Google Cloud lab tutorial",
    );
    window.open(`https://eplus.dev/?q=${encodedQuery}`, "_blank");
  },

  /**
   * Search the current lab on YouTube
   */
  searchOnYouTube(): void {
    try {
      const combined = SearchService.createCombinedQuery();
      const encodedQuery = encodeURIComponent(
        combined ||
          browser.i18n.getMessage("labFallbackQuery") ||
          "Google Cloud lab tutorial",
      );
      const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodedQuery}`;
      window.open(youtubeSearchUrl, "_blank");
    } catch (error) {
      // Fallback to simple search
      const fallbackQuery = encodeURIComponent(
        browser.i18n.getMessage("labFallbackQuery") ||
          "Google Cloud lab tutorial",
      );
      window.open(
        `https://www.youtube.com/results?search_query=${fallbackQuery}`,
        "_blank",
      );
    }
  },

  /**
   * Search the current lab on Google
   */
  searchOnGoogle(): void {
    UIComponents.searchOnEngine("google");
  },

  /**
   * Search the current lab on a selected engine
   */
  searchOnEngine(engine: string): void {
    try {
      const combined = SearchService.createCombinedQuery();
      const encodedQuery = encodeURIComponent(
        combined ||
          browser.i18n.getMessage("labFallbackQuery") ||
          "Google Cloud lab tutorial",
      );
      let url: string;
      switch ((engine || "").toLowerCase()) {
        case "bing":
          url = `https://www.bing.com/search?q=${encodedQuery}`;
          break;
        case "baidu":
          url = `https://www.baidu.com/s?wd=${encodedQuery}`;
          break;
        case "yahoo":
          url = `https://search.yahoo.com/search?p=${encodedQuery}`;
          break;
        case "coccoc":
          url = `https://coccoc.com/search?query=${encodedQuery}`;
          break;
        case "yandex":
          url = `https://yandex.com/search/?text=${encodedQuery}`;
          break;
        case "brave":
          // Brave uses the standard search endpoint
          url = `https://search.brave.com/search?q=${encodedQuery}`;
          break;
        case "duckduckgo":
          url = `https://duckduckgo.com/?q=${encodedQuery}`;
          break;
        case "google":
        default:
          url = `https://www.google.com/search?q=${encodedQuery}`;
      }
      window.open(url, "_blank");
    } catch (error) {
      const fallbackQuery = encodeURIComponent(
        browser.i18n.getMessage("labFallbackQuery") ||
          "Google Cloud lab tutorial",
      );
      window.open(`https://www.google.com/search?q=${fallbackQuery}`, "_blank");
    }
  },

  /**
   * Create a copy button for profile links
   */
  createCopyButton(linkElement: HTMLAnchorElement): HTMLButtonElement {
    const copyButton = document.createElement("button");
    copyButton.textContent =
      browser.i18n.getMessage("labelCopyLink") || "Copy Link";

    Object.assign(copyButton.style, {
      marginLeft: "10px",
      padding: "5px 10px",
      fontSize: "14px",
      cursor: "pointer",
      backgroundColor: "#007bff",
      color: "#fff",
      border: "none",
      borderRadius: "4px",
    });

    copyButton.addEventListener("click", (event) => {
      event.preventDefault();
      UIComponents.handleCopyLink(linkElement.href);
    });

    return copyButton;
  },

  /**
   * Copy the public profile URL and display a single temporary confirmation infobox.
   *
   * @param href - Public profile URL to copy.
   */
  async handleCopyLink(href: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(href);

      const publicProfileElement = document.querySelector(
        ".ql-body-medium.public-profile.public",
      );

      if (publicProfileElement) {
        document
          .querySelectorAll("#clipboard")
          .forEach((node) => node.remove());
        const infobox = document.createElement("ql-infobox");
        infobox.id = "clipboard";
        infobox.className = "l-mtl";
        infobox.textContent = ` ${browser.i18n.getMessage(
          "messageLinkCopiedToClipboard",
        )} `;
        publicProfileElement.insertAdjacentElement("afterend", infobox);
      }

      if (activeClipboardTimer !== null) {
        clearTimeout(activeClipboardTimer);
      }
      activeClipboardTimer = setTimeout(() => {
        document
          .querySelectorAll("#clipboard")
          .forEach((node) => node.remove());
        activeClipboardTimer = null;
      }, 4000);
    } catch (err) {
      // Failed to copy link - silently continue
      console.debug("Failed to copy profile link:", err);
    }
  },
};

export default UIComponents;

/**
 * Apply live search setting notifications from background/options to open lab controls.
 *
 * @param message - Runtime broadcast payload from background.
 */
function handleLiveSearchSettingsMessage(message: unknown): void {
  try {
    if (!message || typeof message !== "object") return;
    const payload = message as Record<string, unknown>;
    if (typeof payload.type !== "string") return;

    if (payload.type === "preferredSearchEngineChanged") {
      latestPreferredEngine = String(payload.engine || "google");
      const engineLabel = getEngineLabel(latestPreferredEngine);

      for (const root of collectOpenSearchRoots()) {
        root
          .querySelectorAll<HTMLSelectElement>("#search-engine-select")
          .forEach((selectElement) => {
            selectElement.value = latestPreferredEngine;
          });

        root
          .querySelectorAll<HTMLElement>("#configured-search-btn")
          .forEach((button) => {
            button.textContent = engineLabel;
          });
      }
      return;
    }

    if (payload.type === "searchFeatureChanged") {
      latestSearchEnabled = Boolean(payload.enabled);
      for (const root of collectOpenSearchRoots()) {
        applySearchControlsVisibility(
          root,
          latestSearchEnabled,
          latestEplusEnabled,
        );
      }
      return;
    }

    if (payload.type === "enableEplusSearchChanged") {
      latestEplusEnabled = Boolean(payload.enabled);
      for (const root of collectOpenSearchRoots()) {
        applySearchControlsVisibility(
          root,
          latestSearchEnabled,
          latestEplusEnabled,
        );
      }
    }
  } catch (error) {
    console.debug("Failed to apply live search setting update:", error);
  }
}

// Listen for runtime messages to update configured search UI in-place
try {
  if (
    typeof browser !== "undefined" &&
    browser.runtime &&
    browser.runtime.onMessage
  ) {
    browser.runtime.onMessage.addListener((message: unknown) => {
      handleLiveSearchSettingsMessage(message);
    });
  }
} catch (error) {
  // Ignore environments without extension runtime messaging
  console.debug("Runtime messaging listener unavailable:", error);
}
