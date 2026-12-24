import { fakeBrowser } from "wxt/testing/fake-browser";
import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { mountSeasonPreview } from "../../services/seasonPreview";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

it("switches six development scenarios in one popup without touching Hub or account storage", async () => {
  vi.spyOn(fakeBrowser.i18n, "getMessage").mockReturnValue("");
  const network = vi.fn();
  vi.stubGlobal("fetch", network);
  const before = await fakeBrowser.storage.local.get(null);
  const markup = readFileSync("entrypoints/popup/index.html", "utf8");
  document.body.innerHTML = new DOMParser().parseFromString(
    markup,
    "text/html",
  ).body.innerHTML;
  await mountSeasonPreview("invalid");
  const choices = document.querySelectorAll<HTMLButtonElement>(
    "#arcade-dev-season-preview button",
  );
  const history = document.querySelector<HTMLInputElement>(
    "#arcade-dev-season-preview input",
  );
  const panel = document.getElementById("popup-arcade-season-panel");
  if (!history || !panel) throw new Error("Missing preview controls");
  expect(choices.length).toBe(6);
  expect(choices[0].getAttribute("aria-pressed")).toBe("true");
  expect(document.getElementById("arcade-facilitator-points")).toBeNull();
  for (const [scenario, points, hidden] of [
    ["2026", "120", true],
    ["gap-2026", "120", true],
    ["2027-s1", "31", false],
    ["gap-2027-s1", "31", false],
    ["2027-s2", "0", false],
    ["offline", "—", true],
    ["2027-s1", "31", false],
  ] as const) {
    const choice = Array.from(choices).find(
      (button) => button.dataset.scenario === scenario,
    );
    if (!choice) throw new Error(`Missing scenario ${scenario}`);
    choice.click();
    await vi.waitFor(() => expect(history.disabled).toBe(false));
    expect(choice.getAttribute("aria-pressed")).toBe("true");
    expect(document.getElementById("arcade-points")?.textContent).toBe(points);
    expect(panel.hidden).toBe(hidden);
    if (scenario.endsWith("s1")) {
      expect(panel.textContent).toContain("2027 · Season 1");
      expect(document.getElementById("current-level")?.textContent).toContain(
        "Silver",
      );
      expect(document.getElementById("next-level")?.textContent).toContain("9");
    }
    if (scenario === "2027-s2") {
      expect(panel.textContent).toContain("2027 · Season 2");
      expect(document.getElementById("current-level")?.textContent).toContain(
        "Tiers pending",
      );
    }
    if (scenario.startsWith("gap-")) {
      expect(
        document.querySelector("#arcade-dev-season-preview [role=status]")
          ?.textContent,
      ).toContain("Ended");
    }
  }
  history.checked = false;
  history.dispatchEvent(new Event("change"));
  await vi.waitFor(() => expect(history.disabled).toBe(false));
  expect(panel.hidden).toBe(true);
  expect(network).not.toHaveBeenCalled();
  expect(await fakeBrowser.storage.local.get(null)).toEqual(before);
});
