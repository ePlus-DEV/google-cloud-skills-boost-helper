import { afterEach, expect, it, vi } from "vitest";
import { mountBonusMilestoneControl } from "../../components/BonusMilestoneControl";

vi.mock("../../components/BonusMilestoneControl", () => ({
  mountBonusMilestoneControl: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  vi.resetModules();
});

it.each([
  [true, "development", "true", 0],
  [true, "development", "false", 1],
  [true, "development", undefined, 1],
  [false, "production", "true", 1],
] as const)(
  "guards live bonus startup for DEV=%s mode=%s preview=%s",
  async (development, mode, flag, calls) => {
    vi.stubEnv("DEV", development);
    vi.stubEnv("MODE", mode);
    vi.stubEnv("WXT_ARCADE_SEASON_MOCK", flag);
    await import("../../entrypoints/popup/bonusMilestoneControl");
    document.dispatchEvent(new Event("DOMContentLoaded"));
    expect(mountBonusMilestoneControl).toHaveBeenCalledTimes(calls);
  },
);
