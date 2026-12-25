import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ApiClient from "../../services/apiClient";
import LabService from "../../services/labService";
import SearchService from "../../services/searchService";
import StorageService from "../../services/storageService";

/**
 * Override `window.location` with a parsed URL instance for routing tests.
 *
 * @param targetUrl - Full URL string to assign to global `location`.
 */
function assignBrowserLocation(targetUrl: string): void {
  vi.stubGlobal("location", new URL(targetUrl));
}

/**
 * Mock solution search so lab processing resolves one matched solution post.
 *
 * @returns Spy for the solutions API fetch.
 */
function mockMatchedSolutionSearch() {
  const matchedPost = {
    id: "post-late-anchor",
    title: "Sample Lab GSP100",
    url: "https://eplus.dev/sample-lab-gsp100",
    slug: "sample-lab-gsp100",
    datePublished: "",
  };
  vi.spyOn(SearchService, "extractQueryText").mockReturnValue("Sample Lab");
  vi.spyOn(SearchService, "createCombinedQuery").mockReturnValue(
    "Sample Lab GSP100",
  );
  vi.spyOn(SearchService, "createSolutionMatchQuery").mockReturnValue(
    "Sample Lab GSP100",
  );
  vi.spyOn(SearchService, "findBestMatch").mockReturnValue({
    url: matchedPost.url,
    title: matchedPost.title,
  });
  return vi
    .spyOn(ApiClient, "fetchPostsOfPublication")
    .mockImplementation(() => Promise.resolve([matchedPost]));
}

describe("LabService", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    LabService.cleanupActiveResources();
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
  });

  afterEach(() => {
    LabService.cleanupActiveResources();
    document.body.innerHTML = "";
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("isLabPage", () => {
    it("matches supported www and apex skills.google lab routes", () => {
      const supportedUrls = [
        "https://www.skills.google/games/123/labs/456",
        "https://skills.google/course_templates/12/labs/34",
        "https://skills.google/focuses/9876",
        "https://www.skills.google/paths/1/course_templates/2/labs/3",
      ];

      for (const candidateUrl of supportedUrls) {
        assignBrowserLocation(candidateUrl);
        expect(LabService.isLabPage()).toBe(true);
      }
    });

    it("rejects game overview pages, account routes, insecure schemes, and external hosts", () => {
      const unsupportedUrls = [
        "https://www.skills.google/games/123",
        "https://skills.google/games/123?tab=overview",
        "https://www.skills.google/my_account/profile",
        "http://www.skills.google/focuses/9876",
        "https://example.com/focuses/9876",
      ];

      for (const candidateUrl of unsupportedUrls) {
        assignBrowserLocation(candidateUrl);
        expect(LabService.isLabPage()).toBe(false);
      }
    });
  });

  describe("processLabPage", () => {
    it("replaces loading state with fallback controls when API fetch rejects", async () => {
      assignBrowserLocation("https://skills.google/focuses/9876");
      document.body.innerHTML = '<h2 id="step1">Overview</h2>';

      vi.spyOn(SearchService, "extractQueryText").mockReturnValue("Sample Lab");
      vi.spyOn(SearchService, "createCombinedQuery").mockReturnValue(
        "Sample Lab GSP100",
      );
      vi.spyOn(ApiClient, "fetchPostsOfPublication").mockImplementation(() =>
        Promise.reject(new Error("Network failure")),
      );
      vi.spyOn(StorageService, "isSearchFeatureEnabled").mockImplementation(
        () => Promise.resolve(true),
      );
      vi.spyOn(StorageService, "isEplusSearchEnabled").mockImplementation(() =>
        Promise.resolve(true),
      );
      vi.spyOn(StorageService, "getPreferredSearchEngine").mockImplementation(
        () => Promise.resolve("bing"),
      );

      await LabService.processLabPage();

      const injectedNodes = document.querySelectorAll(".eplus-lab-solution");
      expect(injectedNodes).toHaveLength(1);
      expect(injectedNodes[0].textContent).not.toContain("labThinking");
      expect(
        injectedNodes[0].querySelector(".eplus-no-solution-box"),
      ).not.toBeNull();
      expect(
        injectedNodes[0]
          .querySelector("#configured-search-btn")
          ?.textContent?.trim(),
      ).toBe("labBingSearch");
    });

    it("deduplicates same-route processing and injects drawer solution inside nested shadow roots", async () => {
      vi.useFakeTimers();
      assignBrowserLocation("https://www.skills.google/games/10/labs/20");

      document.body.innerHTML = `
        <h2 id="step1">Task 1</h2>
        <div id="lab-instructions">
          <div>
            <div class="lab-content__renderable-instructions js-lab-content">
              <ql-lab-header></ql-lab-header>
            </div>
          </div>
        </div>
      `;

      const labHeader = document.querySelector("ql-lab-header") as HTMLElement;
      const labHeaderShadow = labHeader.attachShadow({ mode: "open" });
      const stickyControls = document.createElement("div");
      stickyControls.id = "lab-sticky-controls";
      const sideSheet = document.createElement("ql-lab-control-side-sheet");
      stickyControls.appendChild(sideSheet);
      labHeaderShadow.appendChild(stickyControls);

      const sideSheetShadow = sideSheet.attachShadow({ mode: "open" });
      const credentialContainer = document.createElement("div");
      credentialContainer.className = "credential-container";
      const drawerContent = document.createElement("div");
      drawerContent.className = "content";
      drawerContent.appendChild(credentialContainer);
      const drawer = document.createElement("ql-drawer");
      drawer.appendChild(drawerContent);
      const drawerContainer = document.createElement("ql-drawer-container");
      drawerContainer.appendChild(drawer);
      sideSheetShadow.appendChild(drawerContainer);

      const matchedPost = {
        id: "post-1",
        title: "Sample Lab GSP100",
        url: "https://eplus.dev/sample-lab-gsp100",
        slug: "sample-lab-gsp100",
        datePublished: "",
      };

      vi.spyOn(SearchService, "extractQueryText").mockReturnValue("Sample Lab");
      vi.spyOn(SearchService, "createCombinedQuery").mockReturnValue(
        "Sample Lab GSP100",
      );
      const fetchPostsSpy = vi
        .spyOn(ApiClient, "fetchPostsOfPublication")
        .mockImplementation(() => Promise.resolve([matchedPost]));
      vi.spyOn(SearchService, "findBestMatch").mockReturnValue({
        url: matchedPost.url,
        title: matchedPost.title,
      });

      await LabService.processLabPage();
      await LabService.processLabPage();
      await vi.advanceTimersByTimeAsync(50);

      expect(fetchPostsSpy).toHaveBeenCalledTimes(1);
      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(1);
      expect(
        document
          .querySelector(".eplus-lab-solution")
          ?.querySelector("#lab-solution-btn"),
      ).not.toBeNull();
      expect(
        credentialContainer.querySelectorAll(".eplus-drawer-solution"),
      ).toHaveLength(1);

      LabService.cleanupActiveResources();
      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(0);
      expect(
        credentialContainer.querySelectorAll(".eplus-drawer-solution"),
      ).toHaveLength(0);
    });

    it("uses clean title plus course ID via createSolutionMatchQuery when outline starts with a task", async () => {
      assignBrowserLocation("https://www.skills.google/focuses/9911");
      document.body.innerHTML = `
        <h1 class="ql-title-large">Deploy Cloud Run Service</h1>
        <ul>
          <li class="lab-content__outline js-lab-content-outline">
            Task 1: Configure IAM and Service Accounts
          </li>
        </ul>
        <h2 id="step1">Task 1</h2>
      `;

      const fetchPostsSpy = vi
        .spyOn(ApiClient, "fetchPostsOfPublication")
        .mockImplementation(() =>
          Promise.resolve([
            {
              id: "post-cloud-run",
              title: "Deploy Cloud Run Service (Solution)",
              slug: "deploy-cloud-run-service",
              url: "https://eplus.dev/deploy-cloud-run-service",
              datePublished: "",
            },
          ]),
        );

      await LabService.processLabPage();

      expect(fetchPostsSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          query: "Deploy Cloud Run Service",
        }),
      );
      expect(
        document
          .querySelector(".eplus-lab-solution")
          ?.querySelector("#lab-solution-btn"),
      ).not.toBeNull();
    });

    it("injects the solution when the lab anchor renders after load", async () => {
      vi.useFakeTimers();
      assignBrowserLocation("https://www.skills.google/games/10/labs/30");
      document.body.innerHTML = "<main>Loading lab</main>";
      const fetchPostsSpy = mockMatchedSolutionSearch();

      await LabService.processLabPage();
      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(0);
      expect(fetchPostsSpy).not.toHaveBeenCalled();

      document.body.innerHTML = '<h2 id="step1">Overview</h2>';
      await vi.advanceTimersByTimeAsync(500);

      expect(fetchPostsSpy).toHaveBeenCalledTimes(1);
      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(1);
      expect(
        document
          .querySelector(".eplus-lab-solution")
          ?.querySelector("#lab-solution-btn"),
      ).not.toBeNull();
    });

    it("gives up quietly when the lab anchor never renders", async () => {
      vi.useFakeTimers();
      assignBrowserLocation("https://www.skills.google/games/10/labs/31");
      document.body.innerHTML = "<main>Loading lab</main>";
      const fetchPostsSpy = mockMatchedSolutionSearch();

      await LabService.processLabPage();
      await vi.advanceTimersByTimeAsync(16_000);

      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(0);
      expect(fetchPostsSpy).not.toHaveBeenCalled();

      // The bounded wait has ended, so a late anchor no longer injects.
      document.body.innerHTML = '<h2 id="step1">Overview</h2>';
      await vi.advanceTimersByTimeAsync(500);
      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(0);
      expect(fetchPostsSpy).not.toHaveBeenCalled();
    });

    it("cancels the anchor wait when the route changes", async () => {
      vi.useFakeTimers();
      assignBrowserLocation("https://www.skills.google/games/10/labs/32");
      document.body.innerHTML = "<main>Loading lab</main>";
      const fetchPostsSpy = mockMatchedSolutionSearch();

      await LabService.processLabPage();
      assignBrowserLocation("https://www.skills.google/games/10/labs/33");
      document.body.innerHTML = '<h2 id="step1">Overview</h2>';
      await vi.advanceTimersByTimeAsync(500);

      expect(document.querySelectorAll(".eplus-lab-solution")).toHaveLength(0);
      expect(fetchPostsSpy).not.toHaveBeenCalled();
    });
  });
});
