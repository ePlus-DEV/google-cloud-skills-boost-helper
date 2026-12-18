import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type RuntimeMessageHandler = (message: unknown) => unknown;

/**
 * Dynamically load clean `UIComponents`, `StorageService`, and `SearchService` instances while
 * capturing the runtime message listener registered during module evaluation.
 *
 * @returns Loaded modules plus the captured runtime message listener callback.
 */
async function loadFreshUiComponentsModule(): Promise<{
  UIComponents: typeof import("../../components/uiComponents").default;
  StorageService: typeof import("../../services/storageService").default;
  SearchService: typeof import("../../services/searchService").default;
  runtimeListener: RuntimeMessageHandler;
}> {
  vi.resetModules();

  let capturedListener: RuntimeMessageHandler | null = null;
  vi.spyOn(browser.runtime.onMessage, "addListener").mockImplementation(
    (listener) => {
      capturedListener = listener as RuntimeMessageHandler;
    },
  );

  const [
    { default: StorageService },
    { default: SearchService },
    { default: UIComponents },
  ] = await Promise.all([
    import("../../services/storageService"),
    import("../../services/searchService"),
    import("../../components/uiComponents"),
  ]);

  if (!capturedListener) {
    throw new Error(
      "Expected UIComponents to register a runtime message listener",
    );
  }

  return {
    UIComponents,
    StorageService,
    SearchService,
    runtimeListener: capturedListener,
  };
}

/**
 * Query a required DOM element inside a parent node or fail fast with a contextual error.
 *
 * @param root - Document, shadow root, or element to query.
 * @param selector - CSS selector identifying the expected element.
 * @returns Matching typed element.
 * @throws Error when no element matches `selector`.
 */
function requireElement<T extends Element>(
  root: ParentNode,
  selector: string,
): T {
  const matched = root.querySelector<T>(selector);
  if (!matched) {
    throw new Error(`Expected element matching "${selector}"`);
  }
  return matched;
}

describe("UIComponents", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
  });

  afterEach(() => {
    document.body.innerHTML = "";
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders configured engine immediately and binds search click listeners without delay", async () => {
    const { UIComponents, StorageService, SearchService } =
      await loadFreshUiComponentsModule();

    vi.spyOn(StorageService, "isSearchFeatureEnabled").mockImplementation(() =>
      Promise.resolve(true),
    );
    vi.spyOn(StorageService, "isEplusSearchEnabled").mockImplementation(() =>
      Promise.resolve(true),
    );
    vi.spyOn(StorageService, "getPreferredSearchEngine").mockImplementation(
      () => Promise.resolve("duckduckgo"),
    );
    vi.spyOn(SearchService, "createCombinedQuery").mockReturnValue(
      "BigQuery GSP101",
    );
    const windowOpenSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);

    const element = await UIComponents.createSolutionElement(null);
    document.body.appendChild(element);

    const configuredButton = requireElement<HTMLElement>(
      element,
      "#configured-search-btn",
    );
    const eplusButton = requireElement<HTMLElement>(
      element,
      "#eplus-search-btn",
    );
    const youtubeButton = requireElement<HTMLElement>(
      element,
      "#youtube-search-btn",
    );

    expect(configuredButton.textContent?.trim()).toBe("labDuckDuckGoSearch");

    // Click immediately without waiting for any setTimeout listener attachment.
    eplusButton.click();
    youtubeButton.click();
    configuredButton.click();
    await Promise.resolve();

    expect(windowOpenSpy).toHaveBeenCalledWith(
      "https://eplus.dev/?q=BigQuery%20GSP101",
      "_blank",
    );
    expect(windowOpenSpy).toHaveBeenCalledWith(
      "https://www.youtube.com/results?search_query=BigQuery%20GSP101",
      "_blank",
    );
    expect(windowOpenSpy).toHaveBeenCalledWith(
      expect.stringContaining("duckduckgo.com"),
      "_blank",
    );
  }, 15_000);

  it("mounts all fallback search buttons hidden when disabled and updates light DOM plus shadow DOM live", async () => {
    const { UIComponents, StorageService, runtimeListener } =
      await loadFreshUiComponentsModule();

    vi.spyOn(StorageService, "isSearchFeatureEnabled").mockImplementation(() =>
      Promise.resolve(false),
    );
    vi.spyOn(StorageService, "isEplusSearchEnabled").mockImplementation(() =>
      Promise.resolve(true),
    );
    vi.spyOn(StorageService, "getPreferredSearchEngine").mockImplementation(
      () => Promise.resolve("google"),
    );

    const lightContainer = await UIComponents.createSolutionElement(null);
    const drawerHost = document.createElement("div");
    const drawerShadowRoot = drawerHost.attachShadow({ mode: "open" });
    const shadowContainer = await UIComponents.createSolutionElement(null);
    drawerShadowRoot.appendChild(shadowContainer);

    document.body.appendChild(lightContainer);
    document.body.appendChild(drawerHost);

    const lightConfiguredButton = requireElement<HTMLElement>(
      lightContainer,
      "#configured-search-btn",
    );
    const shadowConfiguredButton = requireElement<HTMLElement>(
      shadowContainer,
      "#configured-search-btn",
    );
    const shadowEplusButton = requireElement<HTMLElement>(
      shadowContainer,
      "#eplus-search-btn",
    );
    const shadowYoutubeButton = requireElement<HTMLElement>(
      shadowContainer,
      "#youtube-search-btn",
    );

    expect(lightConfiguredButton.style.display).toBe("none");
    expect(shadowEplusButton.style.display).toBe("none");
    expect(shadowYoutubeButton.style.display).toBe("none");

    const enableResult = runtimeListener({
      type: "searchFeatureChanged",
      enabled: true,
    });
    expect(enableResult).toBeUndefined();
    expect(lightConfiguredButton.style.display).toBe("inline-flex");
    expect(shadowConfiguredButton.style.display).toBe("inline-flex");
    expect(shadowEplusButton.style.display).toBe("inline-flex");
    expect(shadowYoutubeButton.style.display).toBe("inline-flex");

    const engineResult = runtimeListener({
      type: "preferredSearchEngineChanged",
      engine: "bing",
    });
    expect(engineResult).toBeUndefined();
    expect(lightConfiguredButton.textContent?.trim()).toBe("labBingSearch");
    expect(shadowConfiguredButton.textContent?.trim()).toBe("labBingSearch");

    const eplusToggleResult = runtimeListener({
      type: "enableEplusSearchChanged",
      enabled: false,
    });
    expect(eplusToggleResult).toBeUndefined();
    expect(shadowEplusButton.style.display).toBe("none");
    expect(shadowConfiguredButton.style.display).toBe("inline-flex");
  }, 15_000);

  it("replaces previous clipboard confirmation infobox and cleans up after timeout", async () => {
    vi.useFakeTimers();
    const { UIComponents } = await loadFreshUiComponentsModule();

    document.body.innerHTML = `
      <div class="ql-body-medium public-profile public">
        <a href="https://www.skills.google/public_profiles/abc">Profile</a>
      </div>
    `;

    const writeTextSpy = vi
      .fn()
      .mockImplementation(() => Promise.resolve(undefined));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    await UIComponents.handleCopyLink(
      "https://www.skills.google/public_profiles/abc",
    );
    await UIComponents.handleCopyLink(
      "https://www.skills.google/public_profiles/abc",
    );

    expect(writeTextSpy).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll("#clipboard")).toHaveLength(1);
    expect(document.querySelector("#clipboard")?.textContent?.trim()).toBe(
      "messageLinkCopiedToClipboard",
    );

    vi.advanceTimersByTime(4000);
    expect(document.querySelectorAll("#clipboard")).toHaveLength(0);
  }, 15_000);
});
