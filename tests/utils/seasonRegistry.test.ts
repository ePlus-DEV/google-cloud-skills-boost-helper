import { afterEach, expect, it, vi } from "vitest";
import { getQueryableArcadeSeasons } from "../../utils/arcadeSeasonStorage";
import { defaultSeason } from "../../utils/popupSeason";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([null, "", "missing", "2027-s1"])(
  "rejects disabled or inconsistent registry default %s",
  async (defaultSeasonId) => {
    vi.stubEnv("WXT_ARCADE_POINT_URL", "https://example.test/api/v3/arcade");
    const seasons = [
      { id: "2026", name: "2026", status: "ended", queryEnabled: true },
      { id: "2027-s1", name: "S1", status: "scheduled", queryEnabled: false },
    ];
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ defaultSeasonId, seasons }),
        }),
      ),
    );
    expect(defaultSeason(await getQueryableArcadeSeasons())).toBeUndefined();
  },
);
