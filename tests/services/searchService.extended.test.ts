import { describe, it, expect, beforeEach } from "vitest";
import SearchService from "../../services/searchService";

describe("SearchService.findBestMatchUrl - extended", () => {
  it("rejects match with different month/year", () => {
    const posts = [
      {
        id: "0",
        title: "Arcade Quiz July 2025",
        url: "https://example.com/july",
        slug: "july",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Arcade Quiz August 2025",
    );
    expect(result).toBeNull();
  });

  it("accepts match with same month/year", () => {
    const posts = [
      {
        id: "0",
        title: "Arcade Quiz July 2025",
        url: "https://example.com/july",
        slug: "july",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Arcade Quiz July 2025",
    );
    expect(result).toContain("july");
  });

  it("handles (Solution) suffix in post title", () => {
    const posts = [
      {
        id: "0",
        title: "Deploy a Kubernetes Cluster (Solution)",
        url: "https://example.com/k8s",
        slug: "k8s",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Deploy a Kubernetes Cluster",
    );
    expect(result).toContain("k8s");
  });

  it("returns null when URL is missing from best match", () => {
    const posts = [
      {
        id: "0",
        title: "Deploy a Kubernetes Cluster",
        slug: "k8s",
        datePublished: "",
        url: undefined as unknown as string,
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Deploy a Kubernetes Cluster",
    );
    expect(result).toBeNull();
  });

  it("uses custom fuseOptions when provided", () => {
    const posts = [
      {
        id: "0",
        title: "Deploy a Kubernetes Cluster",
        url: "https://example.com/k8s",
        slug: "k8s",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Deploy a Kubernetes Cluster",
      { threshold: 0.3, keys: ["title"] },
    );
    expect(result).toContain("k8s");
  });

  it("rejects low similarity match", () => {
    const posts = [
      {
        id: "0",
        title: "Introduction to Machine Learning",
        url: "https://example.com/ml",
        slug: "ml",
        datePublished: "",
      },
    ];
    // Completely different topic
    const result = SearchService.findBestMatchUrl(
      posts,
      "Deploy Kubernetes on GKE Advanced",
    );
    expect(result).toBeNull();
  });

  it("matches titles with year prefix like [2025]", () => {
    const posts = [
      {
        id: "0",
        title: "Networking 101 - GSP016",
        url: "https://eplus.dev/networking-101-gsp016",
        slug: "networking-101-gsp016",
        datePublished: "2024-09-03T12:59:22.687Z",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "[2025] Networking 101 - GSP016",
    );
    expect(result).toContain("networking-101-gsp016");
  });

  it("prioritizes course ID match over title variations", () => {
    const posts = [
      {
        id: "0",
        title: "[2025] Networking 101 - GSP016",
        url: "https://eplus.dev/2025-networking-101-gsp016",
        slug: "2025-networking-101-gsp016",
        datePublished: "2025-04-15T09:50:22.669Z",
      },
      {
        id: "1",
        title: "Networking 101 - GSP016",
        url: "https://eplus.dev/networking-101-gsp016",
        slug: "networking-101-gsp016",
        datePublished: "2024-09-03T12:59:22.687Z",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Networking 101 - GSP016",
    );
    // Should match one of them (both have GSP016)
    expect(result).toBeDefined();
    expect(result).toMatch(/networking-101-gsp016/);
  });

  it("does not return unrelated posts[0] when all candidates fail validation", () => {
    const posts = [
      {
        id: "0",
        title: "Unrelated Networking Lab - GSP999",
        url: "https://example.com/unrelated-gsp999",
        slug: "unrelated-gsp999",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Arcade Quiz Week 1 2025",
    );
    expect(result).toBeNull();
  });

  it("does not confuse partial course IDs in fallback matching", () => {
    const posts = [
      {
        id: "0",
        title: "Completely Different Course - GSP120",
        url: "https://example.com/gsp120",
        slug: "gsp120",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Intro Lab - GSP12",
    );
    expect(result).toBeNull();
  });

  it("does not treat non-month words before years as incompatible months", () => {
    const posts = [
      {
        id: "0",
        title: "Google Cloud Arcade 2025 Challenge",
        url: "https://example.com/arcade-2025",
        slug: "arcade-2025",
        datePublished: "",
      },
    ];
    const result = SearchService.findBestMatchUrl(
      posts,
      "Google Cloud Boost 2025 Challenge",
    );
    expect(result).toContain("arcade-2025");
  });

  it("preserves matched title when post URL is relative", () => {
    const posts = [
      {
        id: "0",
        title: "Deploy a Kubernetes Cluster",
        url: "/deploy-k8s",
        slug: "deploy-k8s",
        datePublished: "",
      },
    ];
    const match = SearchService.findBestMatch(
      posts,
      "Deploy a Kubernetes Cluster",
    );
    expect(match).toEqual({
      url: expect.stringMatching(/^\/deploy-k8s\?t=\d+$/),
      title: "Deploy a Kubernetes Cluster",
    });
  });
});

describe("SearchService.extractQueryText - extended", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("returns first outline item text when not Overview", () => {
    document.body.innerHTML = `
      <ul>
        <li class="lab-content__outline js-lab-content-outline">Task 1: Setup</li>
      </ul>
    `;
    const result = SearchService.extractQueryText();
    expect(result).toBe("Task 1: Setup");
  });

  it("returns lab title when first item is Overview", () => {
    document.body.innerHTML = `
      <ul>
        <li class="lab-content__outline js-lab-content-outline">Overview</li>
      </ul>
      <h1 class="ql-display-large lab-preamble__title">My Lab</h1>
    `;
    const result = SearchService.extractQueryText();
    expect(result).toBe("My Lab");
  });
});

describe("SearchService.createCombinedQuery - extended", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("combines lab title and query text", () => {
    document.body.innerHTML = `
      <h1 class="ql-display-large lab-preamble__title">Lab Title</h1>
      <ul>
        <li class="lab-content__outline js-lab-content-outline">Task 1</li>
      </ul>
    `;
    const result = SearchService.createCombinedQuery();
    expect(result).toContain("Lab Title");
    expect(result).toContain("Task 1");
  });

  it("returns trimmed result when no elements found", () => {
    const result = SearchService.createCombinedQuery();
    expect(result).toBe("");
  });
});
