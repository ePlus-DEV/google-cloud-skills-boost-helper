const BACK_TO_TOP_ID = "eplus-back-to-top-float";
const SCROLL_THRESHOLD = 300;
const HIDE_DELAY_MS = 210;
const RESCAN_DELAY_MS = 250;

type LifecycleContext = {
  onInvalidated: (callback: () => void) => void;
};

interface BackToTopState {
  activeTarget: Element | Window;
  targets: Set<Element | Window>;
  listeners: Map<Element, EventListener>;
  frameRequested: boolean;
  frameId: number | null;
  hideTimer: number | null;
  rescanTimer: number | null;
  pendingRoots: Set<Document | ShadowRoot | Element>;
  observers: MutationObserver[];
  observedShadowRoots: WeakSet<ShadowRoot>;
  mutationCallback: MutationCallback | null;
}

/**
 * Read vertical scroll offset for either `window` or an inner scrollable element.
 *
 * @param target - Window or Element scroll container.
 * @returns Non-negative vertical scroll position in pixels.
 */
function getScrollTop(target: Element | Window): number {
  if (target === window) {
    return (
      window.scrollY ||
      window.pageYOffset ||
      document.scrollingElement?.scrollTop ||
      0
    );
  }

  return (target as Element).scrollTop || 0;
}

/**
 * Determine whether an element has overflow scrolling enabled and scrollable height.
 *
 * @param element - Candidate DOM element.
 * @returns True when the element can scroll vertically.
 */
function isScrollable(element: Element): boolean {
  if (element.scrollHeight <= element.clientHeight + 8) return false;

  const overflowY = window.getComputedStyle(element).overflowY;
  return ["auto", "scroll", "overlay"].includes(overflowY);
}

/**
 * Observe a newly discovered open ShadowRoot so nested dynamic containers trigger rescans.
 *
 * @param shadowRoot - Open shadow root to monitor.
 * @param state - Shared BackToTop runtime state.
 */
function observeShadowRootIfNeeded(
  shadowRoot: ShadowRoot,
  state: BackToTopState,
): void {
  if (!state.mutationCallback || state.observedShadowRoots.has(shadowRoot)) {
    return;
  }
  state.observedShadowRoots.add(shadowRoot);
  const shadowObserver = new MutationObserver(state.mutationCallback);
  shadowObserver.observe(shadowRoot, {
    childList: true,
    subtree: true,
  });
  state.observers.push(shadowObserver);
}

/**
 * Inspect an element and any nested open shadow roots for scrollable containers.
 *
 * @param element - Element to evaluate.
 * @param targets - Target set receiving discovered scrollable containers.
 * @param visited - Per-pass set preventing duplicate checks across overlapping roots.
 * @param state - Optional runtime state used to attach ShadowRoot observers.
 */
function inspectElement(
  element: Element,
  targets: Set<Element | Window>,
  visited: Set<Element>,
  state?: BackToTopState,
): void {
  if (visited.has(element)) return;
  visited.add(element);

  if (element.id === "lab-instructions" || isScrollable(element)) {
    targets.add(element);
  }

  if (element.shadowRoot) {
    if (state) {
      observeShadowRootIfNeeded(element.shadowRoot, state);
    }
    inspectRoot(element.shadowRoot, targets, visited, state);
  }
}

/**
 * Walk a Document, ShadowRoot, or Element subtree to collect scrollable containers.
 *
 * @param root - Subtree root to traverse.
 * @param targets - Set receiving discovered scrollable containers.
 * @param visited - Per-pass visited element set.
 * @param state - Optional runtime state for ShadowRoot observer registration.
 */
function inspectRoot(
  root: Document | ShadowRoot | Element,
  targets: Set<Element | Window>,
  visited: Set<Element>,
  state?: BackToTopState,
): void {
  if (root instanceof Element) {
    inspectElement(root, targets, visited, state);
  }

  root.querySelectorAll("*").forEach((element) => {
    inspectElement(element, targets, visited, state);
  });
}

/**
 * Remove pending roots that are already contained within another pending root in
 * the same tree so batched mutations do not trigger redundant subtree walks.
 *
 * @param roots - Candidate roots queued during a mutation batch.
 * @returns Deduplicated roots to inspect.
 */
function pruneContainedRoots(
  roots: Set<Document | ShadowRoot | Element>,
): Array<Document | ShadowRoot | Element> {
  const rootList = Array.from(roots);
  return rootList.filter((candidate) => {
    if (!(candidate instanceof Element) || !candidate.isConnected) {
      return candidate instanceof Document || candidate instanceof ShadowRoot;
    }
    return !rootList.some(
      (other) =>
        other !== candidate &&
        other instanceof Node &&
        other.contains(candidate),
    );
  });
}

/**
 * Scan the initial document and shadow roots for scrollable containers.
 *
 * @param state - Shared BackToTop runtime state.
 * @returns Initial set of tracked scroll targets.
 */
function findInitialTargets(state: BackToTopState): Set<Element | Window> {
  const targets = new Set<Element | Window>([window]);
  const visited = new Set<Element>();

  if (document.scrollingElement) {
    targets.add(document.scrollingElement);
  }

  inspectRoot(document, targets, visited, state);
  return targets;
}

/**
 * Smoothly scroll a target container or window back to the top.
 *
 * @param target - Scroll container to reset.
 */
function scrollTargetToTop(target: Element | Window): void {
  if (target === window) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const element = target as HTMLElement;
  if (typeof element.scrollTo === "function") {
    element.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    element.scrollTop = 0;
  }
}

let activeTeardown: (() => void) | null = null;

const BackToTopService = {
  /**
   * Remove the floating Back to Top button, observers, timers, and scroll listeners.
   */
  cleanup(): void {
    activeTeardown?.();
    activeTeardown = null;
  },

  /**
   * Mount the floating Back to Top button and monitor light and open shadow DOM scrollables.
   *
   * @param ctx - Optional WXT lifecycle context for automatic invalidation cleanup.
   */
  initialize(ctx?: LifecycleContext): void {
    if (typeof document === "undefined") return;

    if (!document.body) {
      document.addEventListener(
        "DOMContentLoaded",
        () => BackToTopService.initialize(ctx),
        { once: true },
      );
      return;
    }

    if (document.getElementById(BACK_TO_TOP_ID)) return;

    const state: BackToTopState = {
      activeTarget: window,
      targets: new Set([window]),
      listeners: new Map(),
      frameRequested: false,
      frameId: null,
      hideTimer: null,
      rescanTimer: null,
      pendingRoots: new Set(),
      observers: [],
      observedShadowRoots: new WeakSet(),
      mutationCallback: null,
    };

    const container = document.createElement("div");
    container.id = BACK_TO_TOP_ID;
    Object.assign(container.style, {
      position: "fixed",
      right: "24px",
      bottom: "60px",
      zIndex: "2147483000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none",
      opacity: "0",
      transform: "scale(0.9)",
      transition: "opacity 200ms ease, transform 200ms ease",
      visibility: "hidden",
    });

    const label = browser.i18n.getMessage("backToTop");
    const button = document.createElement("button");
    button.type = "button";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = '<span aria-hidden="true">↑</span>';
    Object.assign(button.style, {
      width: "44px",
      height: "44px",
      minWidth: "44px",
      minHeight: "44px",
      borderRadius: "50%",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      padding: "0",
      cursor: "pointer",
      backgroundColor: "rgba(15, 23, 42, 0.78)",
      border: "1px solid rgba(255, 255, 255, 0.22)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.28)",
      color: "#f8fafc",
      fontSize: "24px",
      lineHeight: "1",
      backdropFilter: "blur(6px)",
    });
    container.appendChild(button);

    /** Reveal the floating Back to Top button. */
    const showFloatingButton = (): void => {
      if (state.hideTimer !== null) {
        window.clearTimeout(state.hideTimer);
        state.hideTimer = null;
      }
      container.style.visibility = "visible";
      container.style.pointerEvents = "auto";
      container.style.opacity = "1";
      container.style.transform = "scale(1)";
    };

    /** Hide the floating Back to Top button after its fade-out transition. */
    const hideFloatingButton = (): void => {
      container.style.pointerEvents = "none";
      container.style.opacity = "0";
      container.style.transform = "scale(0.9)";
      if (state.hideTimer !== null) {
        window.clearTimeout(state.hideTimer);
      }
      state.hideTimer = window.setTimeout(() => {
        state.hideTimer = null;
        if (container.style.opacity === "0") {
          container.style.visibility = "hidden";
        }
      }, HIDE_DELAY_MS);
    };

    /** Recompute the active scroll target and update floating button visibility. */
    const updateVisibility = (): void => {
      state.frameRequested = false;
      state.frameId = null;

      let highestTarget: Element | Window = window;
      let highestPosition = getScrollTop(window);

      state.targets.forEach((target) => {
        const position = getScrollTop(target);
        if (position > highestPosition) {
          highestPosition = position;
          highestTarget = target;
        }
      });

      state.activeTarget = highestTarget;
      if (highestPosition > SCROLL_THRESHOLD) showFloatingButton();
      else hideFloatingButton();
    };

    /** Batch scroll updates onto a single animation frame. */
    const scheduleUpdate = (): void => {
      if (state.frameRequested) return;
      state.frameRequested = true;
      state.frameId = window.requestAnimationFrame(updateVisibility);
    };

    /** Attach passive scroll listeners to tracked elements and detach stale ones. */
    const syncScrollListeners = (): void => {
      state.listeners.forEach((listener, element) => {
        if (!element.isConnected || !state.targets.has(element)) {
          element.removeEventListener("scroll", listener);
          state.listeners.delete(element);
        }
      });

      state.targets.forEach((target) => {
        if (target === window) return;

        const element = target as Element;
        if (state.listeners.has(element)) return;

        const listener: EventListener = scheduleUpdate;
        element.addEventListener("scroll", listener, { passive: true });
        state.listeners.set(element, listener);
      });
    };

    /** Inspect queued mutation roots once and refresh tracked scroll targets. */
    const scanPendingRoots = (): void => {
      state.rescanTimer = null;

      const nextTargets = new Set<Element | Window>(state.targets);
      nextTargets.add(window);

      if (document.scrollingElement) {
        nextTargets.add(document.scrollingElement);
      }

      const rootsToScan = pruneContainedRoots(state.pendingRoots);
      state.pendingRoots.clear();

      const visited = new Set<Element>();
      for (const root of rootsToScan) {
        inspectRoot(root, nextTargets, visited, state);
      }

      nextTargets.forEach((target) => {
        if (target !== window && !(target as Element).isConnected) {
          nextTargets.delete(target);
        }
      });

      state.targets = nextTargets;
      syncScrollListeners();
      scheduleUpdate();
    };

    /**
     * Queue a DOM or ShadowRoot node for a debounced scroll-target rescan.
     *
     * @param root - Mutated target or newly inserted element.
     */
    const scheduleRescan = (root: Document | ShadowRoot | Element): void => {
      state.pendingRoots.add(root);
      if (state.rescanTimer !== null) return;

      state.rescanTimer = window.setTimeout(scanPendingRoots, RESCAN_DELAY_MS);
    };

    /**
     * Queue only direct mutation targets and added elements without climbing all ancestors.
     *
     * @param records - Batch of DOM mutation records.
     */
    const handleMutationRecords: MutationCallback = (records) => {
      records.forEach((record) => {
        if (
          record.target instanceof Element ||
          record.target instanceof ShadowRoot
        ) {
          scheduleRescan(record.target);
        }

        record.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            scheduleRescan(node);
          }
        });
      });
    };

    state.mutationCallback = handleMutationRecords;

    window.addEventListener("scroll", scheduleUpdate, { passive: true });

    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const candidates = [...state.targets].sort(
        (left, right) => getScrollTop(right) - getScrollTop(left),
      );
      const target = candidates[0] || state.activeTarget || window;

      try {
        scrollTargetToTop(target);
      } catch {
        window.scrollTo(0, 0);
      }
    });

    document.body.appendChild(container);
    state.targets = findInitialTargets(state);
    syncScrollListeners();
    scheduleUpdate();

    const documentObserver = new MutationObserver(handleMutationRecords);
    documentObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    state.observers.push(documentObserver);

    /** Tear down all observers, timers, listeners, and the floating container. */
    const teardown = (): void => {
      for (const observer of state.observers) {
        observer.disconnect();
      }
      state.observers.length = 0;

      window.removeEventListener("scroll", scheduleUpdate);
      state.listeners.forEach((listener, element) => {
        element.removeEventListener("scroll", listener);
      });
      state.listeners.clear();

      if (state.rescanTimer !== null) {
        window.clearTimeout(state.rescanTimer);
        state.rescanTimer = null;
      }
      if (state.hideTimer !== null) {
        window.clearTimeout(state.hideTimer);
        state.hideTimer = null;
      }
      if (state.frameId !== null) {
        window.cancelAnimationFrame(state.frameId);
        state.frameId = null;
      }
      state.pendingRoots.clear();
      container.remove();
      if (activeTeardown === teardown) {
        activeTeardown = null;
      }
    };

    activeTeardown = teardown;
    ctx?.onInvalidated(teardown);
  },
};

export default BackToTopService;
