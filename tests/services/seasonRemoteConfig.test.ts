import { afterEach, it, expect, vi } from "vitest";
import FirebaseService from "../../services/firebaseService";
import { popupHistoryEnabled } from "../../utils/popupSeason";

const remote = vi.hoisted(() => ({ fetch: vi.fn(), value: vi.fn() }));
vi.mock("firebase/remote-config", () => ({
  fetchAndActivate: remote.fetch,
  getValue: remote.value,
  getRemoteConfig: vi.fn(),
}));

afterEach(() => {
  Object.assign(FirebaseService, {
    initialized: false,
    remoteConfig: null,
    lastFetchAt: null,
  });
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("hides history on stale fetch failure and retries without confusing unchanged config with failure", async () => {
  const key = "arcade_season_extension_enabled";
  vi.stubEnv("WXT_FIREBASE_FETCH_INTERVAL_MS", "900000");
  vi.spyOn(FirebaseService, "getAllParams").mockReturnValue({});
  expect(await FirebaseService.historyFlag(key)).toBe(false);
  const config = { lastFetchStatus: "success" };
  Object.assign(FirebaseService, {
    initialized: true,
    remoteConfig: config,
    lastFetchAt: Date.now() - 1000000,
  });
  remote.value.mockReturnValue({
    getSource: () => "remote",
    asBoolean: () => true,
  });
  remote.fetch
    .mockRejectedValueOnce(new Error("timeout"))
    .mockResolvedValue(false);
  expect(
    await popupHistoryEnabled((flag) => FirebaseService.historyFlag(flag)),
  ).toBe(false);
  expect(remote.fetch).toHaveBeenCalledTimes(1);
  expect(
    await popupHistoryEnabled((flag) => FirebaseService.historyFlag(flag)),
  ).toBe(true);
  expect(remote.fetch).toHaveBeenCalledTimes(2);
  remote.value.mockReturnValue({
    getSource: () => "remote",
    asBoolean: () => false,
  });
  expect(await FirebaseService.historyFlag(key)).toBe(false);
  remote.value.mockReturnValue({ getSource: () => "default" });
  expect(await FirebaseService.historyFlag(key)).toBe(true);
  config.lastFetchStatus = "throttle";
  expect(await FirebaseService.historyFlag(key)).toBe(false);
});
