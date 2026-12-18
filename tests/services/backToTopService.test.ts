import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BackToTopService from "../../services/backToTopService";

/**
 * Configure an element as a scrollable container with mocked layout metrics and computed overflow.
 *
 * @param element - Target element to configure as scrollable.
 * @param scrollTopValue - Initial scroll offset in pixels.
 */
function configureScrollableContainer(
  element: HTMLElement,
  scrollTopValue: number,
): void {
  Object.defineProperty(element, "scrollHeight", {
    value: 1600,
    configurable: true,
  });
  Object.defineProperty(element, "clientHeight", {
    value: 400,
    configurable: true,
  });
  Object.defineProperty(element, "scrollTop", {
    value: scrollTopValue,
    writable: true,
    configurable: true,
  });
}

describe("BackToTopService", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    BackToTopService.cleanup();
    vi.useFakeTimers();
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
  });

  afterEach(() => {
    BackToTopService.cleanup();
    document.body.innerHTML = "";
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("mounts accessible high-contrast button once and cleans up via lifecycle context", () => {
    let invalidatedCallback: (() => void) | null = null;
    const context = {
      onInvalidated: (callback: () => void): void => {
        invalidatedCallback = callback;
      },
    };

    BackToTopService.initialize(context);
    BackToTopService.initialize(context);

    const container = document.getElementById("eplus-back-to-top-float");
    expect(container).not.toBeNull();
    expect(container?.style.zIndex).toBe("2147483000");

    const button = container?.querySelector("button");
    expect(button).not.toBeNull();
    expect(button?.getAttribute("aria-label")).toBe("backToTop");
    expect(button?.style.color).toBe("rgb(248, 250, 252)");

    expect(invalidatedCallback).not.toBeNull();
    if (invalidatedCallback) {
      (invalidatedCallback as () => void)();
    }

    expect(document.getElementById("eplus-back-to-top-float")).toBeNull();

    // Can be re-initialized cleanly after teardown.
    BackToTopService.initialize();
    expect(document.getElementById("eplus-back-to-top-float")).not.toBeNull();
  });

  it("tracks shadow DOM scroll containers, shows on scroll > 300, and scrolls to top on click", () => {
    const shadowHost = document.createElement("div");
    const shadowRoot = shadowHost.attachShadow({ mode: "open" });
    const shadowScrollBox = document.createElement("div");
    configureScrollableContainer(shadowScrollBox, 0);
    shadowRoot.appendChild(shadowScrollBox);
    document.body.appendChild(shadowHost);

    const originalGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((targetElement) => {
      if (targetElement === shadowScrollBox) {
        return { overflowY: "auto" } as CSSStyleDeclaration;
      }
      return originalGetComputedStyle(targetElement);
    });

    const scrollToSpy = vi.fn();
    Object.defineProperty(shadowScrollBox, "scrollTo", {
      value: scrollToSpy,
      configurable: true,
    });

    BackToTopService.initialize();
    vi.advanceTimersByTime(32);

    const floatingContainer = document.getElementById(
      "eplus-back-to-top-float",
    );
    expect(floatingContainer).not.toBeNull();
    if (!floatingContainer) {
      throw new Error("Expected floating BackToTop container");
    }
    expect(floatingContainer.style.visibility).toBe("hidden");

    Object.defineProperty(shadowScrollBox, "scrollTop", {
      value: 450,
      writable: true,
      configurable: true,
    });
    shadowScrollBox.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(32);

    expect(floatingContainer.style.opacity).toBe("1");
    expect(floatingContainer.style.visibility).toBe("visible");

    const triggerButton = floatingContainer.querySelector("button");
    expect(triggerButton).not.toBeNull();
    triggerButton?.click();
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });

    Object.defineProperty(shadowScrollBox, "scrollTop", {
      value: 0,
      writable: true,
      configurable: true,
    });
    shadowScrollBox.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(250);

    expect(floatingContainer.style.opacity).toBe("0");
    expect(floatingContainer.style.visibility).toBe("hidden");
  });

  it("discovers dynamically injected shadow DOM scroll containers after mutation rescan", async () => {
    const shadowHost = document.createElement("div");
    const shadowRoot = shadowHost.attachShadow({ mode: "open" });
    document.body.appendChild(shadowHost);

    const dynamicScrollBox = document.createElement("div");
    configureScrollableContainer(dynamicScrollBox, 360);

    const originalGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((targetElement) => {
      if (targetElement === dynamicScrollBox) {
        return { overflowY: "scroll" } as CSSStyleDeclaration;
      }
      return originalGetComputedStyle(targetElement);
    });

    BackToTopService.initialize();
    vi.advanceTimersByTime(32);

    shadowRoot.appendChild(dynamicScrollBox);
    // Flush microtasks so MutationObserver delivers the childList mutation inside ShadowRoot.
    await Promise.resolve();
    vi.advanceTimersByTime(300);

    const floatingContainer = document.getElementById(
      "eplus-back-to-top-float",
    );
    expect(floatingContainer).not.toBeNull();
    expect(floatingContainer?.style.opacity).toBe("1");
    expect(floatingContainer?.style.visibility).toBe("visible");
  });
});
