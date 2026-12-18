import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ApiClient from "../../services/apiClient";

describe("ApiClient.fetchPostsOfPublication", () => {
  beforeEach(() => {
    vi.stubEnv("WXT_API_URL", "https://private-solutions.example.test/posts");
    vi.stubEnv(
      "WXT_ARCADE_POINT_URL",
      "https://private-api.example.test/api/v3/arcade",
    );
    vi.spyOn(Date, "now").mockReturnValue(1786413245872);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("uses WXT_API_URL for solution posts and never the Arcade endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([
        {
          _id: "post-1",
          title: "Example Lab",
          slug: "https://content.example.test/example-lab",
          datePublished: "2026-08-11T00:00:00.000Z",
        },
      ]),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await ApiClient.fetchPostsOfPublication({
      publicationId: "unused",
      query: "Example Lab",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://private-solutions.example.test/posts?time=1786413245872",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(fetchMock.mock.calls[0][0]).not.toContain("/api/v3/arcade");
    expect(result).toHaveLength(1);
    expect(result[0]?.url).toBe("https://content.example.test/example-lab");
  });

  it("preserves an existing solution query string when adding the cache buster", async () => {
    vi.stubEnv(
      "WXT_API_URL",
      "https://private-solutions.example.test/posts?source=ext",
    );
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([]),
    });
    vi.stubGlobal("fetch", fetchMock);

    await ApiClient.fetchPostsOfPublication({
      publicationId: "unused",
      query: "anything",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://private-solutions.example.test/posts?source=ext&time=1786413245872",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("does not drop punctuation-heavy or outline-extended queries before SearchService runs", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([
        {
          _id: "post-genai",
          title: "Build a Multi-Modal GenAI Application: Challenge Lab",
          slug: "https://content.example.test/genai-challenge",
          datePublished: "2026-08-11T00:00:00.000Z",
        },
        null,
        { title: 123, slug: "invalid" },
      ]),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await ApiClient.fetchPostsOfPublication({
      publicationId: "unused",
      query:
        "Build a Multi-Modal GenAI Application: Challenge Lab - Task 1: Setup",
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.title).toContain("Multi-Modal GenAI");
  });

  it("returns empty array when WXT_API_URL is unset", async () => {
    vi.stubEnv("WXT_API_URL", "");
    const result = await ApiClient.fetchPostsOfPublication({
      publicationId: "unused",
      query: "Example Lab",
    });
    expect(result).toEqual([]);
  });
});
