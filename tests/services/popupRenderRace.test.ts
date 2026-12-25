import { afterEach, expect, it, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import PopupUIService from "../../services/popupUIService";
import type { Milestone } from "../../types";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

it("ignores delayed tier results after a later account has rendered", async () => {
  document.body.innerHTML =
    '<span id="current-level"></span><span id="arcade-points"></span><span id="game-badge-count"></span>';
  vi.spyOn(fakeBrowser.i18n, "getMessage").mockReturnValue("translated");
  vi.spyOn(PopupUIService, "resolveScoreBonus").mockResolvedValue({
    hasSeasonRules: false,
    facilitatorBonus: 0,
  });
  vi.spyOn(PopupUIService, "startFacilitatorCountdown").mockImplementation(() =>
    Promise.resolve(),
  );
  let finishFirst: ((tiers: Milestone[]) => void) | undefined;
  const tiers = vi
    .spyOn(PopupUIService, "getArcadeMilestones")
    .mockImplementationOnce(
      () =>
        new Promise<Milestone[]>((resolve) => {
          finishFirst = resolve;
        }),
    )
    .mockResolvedValueOnce([{ points: 1, league: "New" }]);
  const earlier = PopupUIService.updateMainUI({ totalArcadePoints: 100 });
  await vi.waitFor(() => expect(tiers).toHaveBeenCalledTimes(1));
  await PopupUIService.updateMainUI({ totalArcadePoints: 5 });
  finishFirst?.([{ points: 10, league: "Old" }]);
  await earlier;
  expect(document.getElementById("current-level")?.textContent).toContain(
    "New",
  );
  expect(document.getElementById("arcade-points")?.textContent).toBe("5");
  PopupUIService.showErrorState();
  expect(document.getElementById("arcade-points")?.textContent).toBe("—");
  expect(document.getElementById("current-level")?.textContent).toBe("");
  expect(document.getElementById("game-badge-count")?.textContent).toBe("");
});
