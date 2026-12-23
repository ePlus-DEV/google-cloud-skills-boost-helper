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
  const selector = document.querySelector<HTMLSelectElement>(
    "#arcade-dev-season-preview select",
  );
  const history = document.querySelector<HTMLInputElement>(
    "#arcade-dev-season-preview input",
  );
  const panel = document.getElementById("popup-arcade-season-panel");
  if (!selector || !history || !panel)
    throw new Error("Missing preview controls");
  expect(selector.value).toBe("2026");
  expect(selector.options.length).toBe(6);
  for (const [scenario, points, hidden] of [
    ["2026", "120", true],
    ["gap-2026", "120", true],
    ["2027-s1", "31", false],
    ["gap-2027-s1", "31", false],
    ["2027-s2", "0", false],
    ["offline", "0", true],
    ["2027-s1", "31", false],
  ] as const) {
    selector.value = scenario;
    selector.dispatchEvent(new Event("change"));
    await vi.waitFor(() => expect(selector.disabled).toBe(false));
    expect(document.getElementById("arcade-points")?.textContent).toBe(points);
    expect(panel.hidden).toBe(hidden);
    if (!hidden)
      expect(panel.textContent).toContain(scenario.replace("gap-", ""));
  }
  history.checked = false;
  history.dispatchEvent(new Event("change"));
  await vi.waitFor(() => expect(selector.disabled).toBe(false));
  expect(panel.hidden).toBe(true);
  expect(network).not.toHaveBeenCalled();
  expect(await fakeBrowser.storage.local.get(null)).toEqual(before);
});
