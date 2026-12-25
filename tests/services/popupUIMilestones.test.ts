import { describe, expect, it } from "vitest";
import PopupUIService from "../../services/popupUIService";

describe("PopupUIService milestone progress and completion", () => {
  const rules2026 = {
    games: 6,
    trivia: 0,
    skills: 18,
    labfree: 0,
    basePoints: 15,
  };

  it("returns 0% without NaN when counts are zero under 2026 rules", () => {
    const progress = PopupUIService.calculateProgressMethods(
      { games: 0, trivia: 0, skills: 0, labfree: 0 },
      rules2026,
    );

    expect(progress.binary).toBe(0);
    expect(progress.isCompleted).toBe(false);
    expect(progress.completedCount).toBe(0);
    expect(progress.totalRequirements).toBe(3);
    expect(Number.isNaN(progress.details.triviaProgress)).toBe(false);
    expect(Number.isNaN(progress.details.labfreeProgress)).toBe(false);
    expect(progress.details.triviaProgress).toBe(0);
    expect(progress.details.labfreeProgress).toBe(0);
  });

  it("enforces basePoints in both calculateProgressMethods and isMilestoneCompleted", () => {
    const highBaseRule = {
      games: 2,
      trivia: 0,
      skills: 4,
      labfree: 0,
      basePoints: 10,
    };
    const counts = { games: 2, trivia: 0, skills: 4, labfree: 0 };

    // Base points = 2 + 0 + 4 * 0.5 = 4 < 10
    const progress = PopupUIService.calculateProgressMethods(
      counts,
      highBaseRule,
    );
    expect(progress.isCompleted).toBe(false);
    expect(progress.binary).toBe(67);
    expect(PopupUIService.isMilestoneCompleted(counts, highBaseRule)).toBe(
      false,
    );

    const satisfiedCounts = { games: 6, trivia: 0, skills: 8, labfree: 0 };
    expect(
      PopupUIService.isMilestoneCompleted(satisfiedCounts, highBaseRule),
    ).toBe(true);
  });
});
