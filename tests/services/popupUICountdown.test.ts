import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const remoteConfig = vi.hoisted(() => ({
  isInitialized: vi.fn(() => true),
  initialize: vi.fn(() => Promise.resolve()),
  getStringParam: vi.fn((_key: string, fallback: string) =>
    Promise.resolve(fallback),
  ),
  getBooleanParam: vi.fn(() => Promise.resolve(true)),
}));

vi.mock("wxt/browser", () => ({
  browser: { i18n: { getMessage: (key: string) => key } },
}));

vi.mock("../../services/firebaseService", () => ({
  default: remoteConfig,
}));

import PopupUIService from "../../services/popupUIService";

describe("PopupUIService countdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-30T00:00:00.000Z"));
    vi.clearAllMocks();
    remoteConfig.isInitialized.mockReturnValue(true);
    remoteConfig.getStringParam.mockImplementation((_key, fallback) =>
      Promise.resolve(fallback),
    );
    remoteConfig.getBooleanParam.mockResolvedValue(true);
    (
      PopupUIService as typeof PopupUIService & {
        _countdownIntervals: Map<string, number>;
      }
    )._countdownIntervals = new Map();
    document.body.innerHTML = "";
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("hides only the disabled countdown without creating a timer", async () => {
    document.body.innerHTML =
      '<div id="disabled" class="countdown-instance" data-program="facilitator"></div>';
    remoteConfig.getBooleanParam.mockResolvedValue(false);

    await PopupUIService.startFacilitatorCountdown();

    expect(
      document.getElementById("disabled")?.classList.contains("hidden"),
    ).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("renders an active timer and updates its counters", async () => {
    document.body.innerHTML = [
      '<div id="active" class="countdown-instance" data-program="arcade">',
      '<span class="countdown-days"></span><span class="countdown-hours"></span>',
      '<span class="countdown-minutes"></span><span class="countdown-seconds"></span>',
      "</div>",
    ].join("");
    remoteConfig.getStringParam.mockImplementation((key) =>
      Promise.resolve(
        key === "countdown_start_arcade" ? "" : "2026-10-30T00:00:03.000Z",
      ),
    );

    await PopupUIService.startFacilitatorCountdown();

    const counter = document.querySelector(".countdown-seconds");
    expect(counter?.textContent).toBe("03");
    await vi.advanceTimersByTimeAsync(1000);
    expect(counter?.textContent).toBe("02");
    await vi.advanceTimersByTimeAsync(2000);
    expect(document.querySelector("#active")?.textContent).toContain(
      "arcadeDeadlinePassed",
    );
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows a display-only estimate after the cutoff and waits at IST midnight", async () => {
    vi.stubEnv("WXT_COUNTDOWN_DEADLINE_ARCADE", "");
    try {
      document.body.innerHTML =
        '<div class="countdown-instance" data-program="arcade"><span data-i18n="arcadeSeasonCountdown"></span><span class="countdown-days"></span></div>';
      vi.setSystemTime(new Date("2026-12-25T18:30:00Z"));

      await PopupUIService.startFacilitatorCountdown();

      expect(remoteConfig.getStringParam).toHaveBeenCalledWith(
        "countdown_deadline_arcade",
        "2026-12-25T23:59:59+05:30",
      );
      expect(document.body.textContent).toContain("arcadeEstimatedStart");
      vi.setSystemTime(new Date("2027-01-04T18:29:59Z"));
      vi.advanceTimersByTime(1000);
      expect(document.body.textContent).toContain("arcadeWaiting");
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("ignores a stale countdown response when a newer refresh owns the card", async () => {
    document.body.innerHTML =
      '<div id="active" class="countdown-instance" data-program="facilitator"><span class="countdown-seconds"></span></div>';
    let resolveOlder!: (deadline: string) => void;
    const olderResponse = new Promise<string>((resolve) => {
      resolveOlder = resolve;
    });
    const olderStarted = new Promise<void>((resolve) => {
      remoteConfig.getStringParam.mockImplementationOnce(() => {
        resolve();
        return olderResponse;
      });
    });
    remoteConfig.getStringParam.mockResolvedValueOnce(
      "2026-10-30T00:00:10.000Z",
    );
    const older = PopupUIService.startFacilitatorCountdown();
    await olderStarted;
    await PopupUIService.startFacilitatorCountdown();
    expect(document.querySelector(".countdown-seconds")?.textContent).toBe(
      "10",
    );
    resolveOlder("2026-10-30T00:00:01.000Z");
    await older;
    expect(document.querySelector(".countdown-seconds")?.textContent).toBe(
      "10",
    );
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(document.querySelector(".countdown-seconds")?.textContent).toBe(
      "09",
    );
  });

  it("creates only one Arcade card after Facilitator expires", async () => {
    document.body.innerHTML = [
      '<section id="milestones-section"></section>',
      '<div id="countdown-container">',
      '<div id="facilitator" class="countdown-instance" data-program="facilitator">',
      '<span class="countdown-days"></span>',
      "</div></div>",
    ].join("");
    remoteConfig.getStringParam.mockImplementation((key) =>
      Promise.resolve(
        key.includes("arcade")
          ? "2026-12-31T00:00:00.000Z"
          : "2026-10-01T00:00:00.000Z",
      ),
    );

    await PopupUIService.startFacilitatorCountdown();
    await vi.advanceTimersByTimeAsync(0);

    expect(document.querySelector("#facilitator")?.textContent).toContain(
      "facilitatorDeadlinePassed",
    );
    expect(
      document.querySelectorAll('.countdown-instance[data-program="arcade"]'),
    ).toHaveLength(1);

    await PopupUIService.startFacilitatorCountdown();
    expect(
      document.querySelectorAll('.countdown-instance[data-program="arcade"]'),
    ).toHaveLength(1);
  });
});

it("prefers a visible Hub schedule over Firebase and falls back to remote before the estimate", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-01T18:30:00Z"));
  vi.stubEnv("WXT_ARCADE_POINT_URL", "https://example.test/api/v3/arcade");
  const scheduled = {
    visible: true,
    status: "scheduled",
    queryEnabled: false,
    startsAt: "2027-01-08",
    timezone: "+05:30",
  };
  const fetchRegistry = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ seasons: [scheduled] }))
    .mockRejectedValue(new Error("offline"));
  vi.stubGlobal("fetch", fetchRegistry);
  remoteConfig.getStringParam.mockImplementation((key, fallback) =>
    Promise.resolve(
      key === "countdown_start_arcade" ? "2027-01-07T00:00:00+05:30" : fallback,
    ),
  );
  document.body.innerHTML =
    '<div class="countdown-instance" data-program="arcade"><span data-i18n="arcadeSeasonCountdown"></span><span class="countdown-days"></span></div>';
  try {
    await PopupUIService.startFacilitatorCountdown();
    expect(document.body.textContent).toContain("arcadeNextStart06");
    await PopupUIService.startFacilitatorCountdown();
    expect(document.body.textContent).toContain("arcadeNextStart05");
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  }
});
