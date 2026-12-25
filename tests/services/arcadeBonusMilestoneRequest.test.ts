import { beforeEach, describe, expect, it, vi } from "vitest";

const bonusMocks = vi.hoisted(() => ({
  getBonusMilestoneRequestContext: vi.fn(),
}));

vi.mock("../../services/bonusMilestoneService", () => ({
  getBonusMilestoneRequestContext: bonusMocks.getBonusMilestoneRequestContext,
}));

vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
    isAxiosError: vi.fn(() => false),
  },
}));

import axios from "axios";
import ArcadeApiService from "../../services/arcadeApiService";

const PROFILE_URL =
  "https://www.skills.google/public_profiles/11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv(
    "WXT_ARCADE_POINT_URL",
    "https://private-api.example.test/api/arcade",
  );
  vi.stubEnv("WXT_ARCADE_CLIENT_KEY", "test-client-key");
  vi.stubEnv("WXT_ARCADE_CLIENT_SECRET", "test-client-secret");
  vi.mocked(axios.post).mockResolvedValue({ status: 200, data: {} });
});

describe("Arcade v3 Bonus Milestone request", () => {
  it("submits true only after the current profile/period is confirmed", async () => {
    bonusMocks.getBonusMilestoneRequestContext.mockResolvedValue({
      bonusMilestoneCompleted: true,
      bonusMilestoneSeasonId: "2026",
      bonusMilestonePeriod: "2026-07-13::2026-09-14",
    });

    await ArcadeApiService.fetchArcadeData(PROFILE_URL);

    expect(bonusMocks.getBonusMilestoneRequestContext).toHaveBeenCalledWith(
      PROFILE_URL,
    );
    expect(axios.post).toHaveBeenCalledWith(
      "https://private-api.example.test/api/v3/arcade",
      expect.objectContaining({
        url: PROFILE_URL,
        profileId: "11111111-1111-4111-8111-111111111111",
        facilitator: {
          bonusMilestoneCompleted: true,
          bonusMilestoneSeasonId: "2026",
          bonusMilestonePeriod: "2026-07-13::2026-09-14",
        },
      }),
      expect.objectContaining({
        timeout: 15_000,
        headers: expect.objectContaining({
          "X-Arcade-Key": "test-client-key",
        }),
      }),
    );
  });

  it("rejects a pinned future score when an old API ignores the season parameter", async () => {
    bonusMocks.getBonusMilestoneRequestContext.mockResolvedValue({
      bonusMilestoneCompleted: false,
    });

    const result = await ArcadeApiService.fetchArcadeData(
      PROFILE_URL,
      "2027-s1",
    );

    expect(result).toBeNull();
    expect(axios.post).toHaveBeenCalledWith(
      "https://private-api.example.test/api/v3/arcade",
      expect.objectContaining({ season: "2027-s1" }),
      expect.any(Object),
    );
  });

  it("ignores blank requestedSeason strings instead of pinning whitespace", async () => {
    bonusMocks.getBonusMilestoneRequestContext.mockResolvedValue({
      bonusMilestoneCompleted: false,
    });

    const result = await ArcadeApiService.fetchArcadeData(PROFILE_URL, "   ");

    expect(result).toEqual(
      expect.objectContaining({
        lastUpdated: expect.any(String),
      }),
    );
    expect(bonusMocks.getBonusMilestoneRequestContext).toHaveBeenCalledWith(
      PROFILE_URL,
    );
    const postedBody = vi.mocked(axios.post).mock.calls[0]?.[1] as Record<
      string,
      unknown
    >;
    expect(postedBody).not.toHaveProperty("season");
  });

  it("submits false when the current season has no claimable bonus", async () => {
    bonusMocks.getBonusMilestoneRequestContext.mockResolvedValue({
      bonusMilestoneCompleted: false,
    });

    await ArcadeApiService.fetchArcadeData(PROFILE_URL);

    expect(axios.post).toHaveBeenCalledWith(
      "https://private-api.example.test/api/v3/arcade",
      expect.objectContaining({
        facilitator: {
          bonusMilestoneCompleted: false,
        },
      }),
      expect.any(Object),
    );
  });
});
