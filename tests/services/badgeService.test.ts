import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BadgeService from "../../services/badgeService";

describe("BadgeService", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    BadgeService.currentPage = 1;
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
  });

  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("escapes untrusted HTML and blocks unsafe image schemes in createBadgeElement", () => {
    const element = BadgeService.createBadgeElement({
      title: '<img src=x onerror="alert(1)">',
      dateEarned: "<b>Nov 2026</b>",
      points: 5,
      imageURL: ["javascript", "alert(1)"].join(":"),
    });

    expect(element.querySelectorAll("img")).toHaveLength(0);
    expect(element.querySelector(".activity-title")?.textContent).toBe(
      '<img src=x onerror="alert(1)">',
    );
    expect(element.querySelector(".activity-date")?.textContent).toBe(
      "<b>Nov 2026</b>",
    );
  });

  it("keeps Load More hidden when totalPages is 1", () => {
    document.body.innerHTML = `
      <button id="load-more" class="hidden">
        <span id="load-more-text"></span>
      </button>
    `;

    BadgeService.setupLoadMoreButton(1, vi.fn());

    const button = document.getElementById("load-more");
    expect(button?.classList.contains("hidden")).toBe(true);
  });

  it("shows Load More when additional pages remain and hides it on the last page", () => {
    document.body.innerHTML = `
      <button id="load-more" class="hidden">
        <span id="load-more-text"></span>
      </button>
    `;
    const renderPage = vi.fn();

    BadgeService.setupLoadMoreButton(2, renderPage);

    const button = document.getElementById("load-more") as HTMLButtonElement;
    expect(button.classList.contains("hidden")).toBe(false);

    button.click();
    expect(renderPage).toHaveBeenCalledTimes(1);
    expect(button.classList.contains("hidden")).toBe(true);
  });
});
