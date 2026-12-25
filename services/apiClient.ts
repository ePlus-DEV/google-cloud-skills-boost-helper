import type { SearchPostsParams } from "../types/api";

type RawApiPost = {
  _id?: unknown;
  title?: unknown;
  slug?: unknown;
  datePublished?: unknown;
};

type ValidApiPost = {
  _id: string;
  title: string;
  slug: string;
  datePublished: string;
};

/**
 * Normalize text for token pre-filtering by removing punctuation while keeping letters and digits.
 *
 * @param text - Raw title, slug, or search query string.
 * @returns Lowercased tokens split on whitespace and hyphens.
 */
function tokenizeNormalizedWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
}

/**
 * Validate raw API post item fields so malformed records do not break search.
 *
 * @param post - Untrusted entry from the solutions JSON response.
 * @returns True when the entry contains usable string title and slug fields.
 */
function isValidApiPost(post: unknown): post is ValidApiPost {
  if (!post || typeof post !== "object") return false;
  const candidate = post as RawApiPost;
  return (
    typeof candidate.title === "string" &&
    candidate.title.trim().length > 0 &&
    typeof candidate.slug === "string" &&
    candidate.slug.trim().length > 0
  );
}

// REST API Client
const ApiClient = (() => {
  /**
   * Fetch posts from REST API and transform to SearchPostsOfPublicationData format.
   *
   * @param params - Query parameters containing the lab search query.
   * @returns Candidate posts suitable for SearchService ranking.
   */
  async function fetchPostsOfPublication(params: SearchPostsParams): Promise<
    Array<{
      id: string;
      title: string;
      slug: string;
      url: string;
      datePublished: string;
    }>
  > {
    const { query } = params;

    try {
      const baseUrl = import.meta.env.WXT_API_URL;
      if (typeof baseUrl !== "string" || !baseUrl.trim()) {
        return [];
      }
      const separator = baseUrl.includes("?") ? "&" : "?";
      // Bound the request so a stalled API cannot leave the injected
      // "Thinking…" spinner on the lab page forever.
      const response = await fetch(`${baseUrl}${separator}time=${Date.now()}`, {
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) {
        if (import.meta.env.MODE === "development") {
          console.error("[ApiClient] API response not OK:", response.status);
        }
        return [];
      }

      const rawPosts = (await response.json()) as unknown;
      if (!Array.isArray(rawPosts)) {
        return [];
      }

      const validPosts = rawPosts.filter(isValidApiPost);
      console.info("[ApiClient] Total posts loaded:", validPosts.length);

      const queryWords = tokenizeNormalizedWords(query || "");
      let filteredPosts = validPosts;

      if (queryWords.length > 0) {
        const strictMatches = validPosts.filter((post) => {
          const titleLower = post.title.toLowerCase();
          const slugLower = post.slug.toLowerCase();
          const titleTokens = new Set(tokenizeNormalizedWords(post.title));
          return queryWords.every(
            (word) =>
              titleTokens.has(word) ||
              titleLower.includes(word) ||
              slugLower.includes(word),
          );
        });

        if (strictMatches.length > 0) {
          filteredPosts = strictMatches;
        } else {
          // Fall back to course ID or distinctive tokens so extra outline/year words
          // do not discard valid solutions before SearchService ranks candidates.
          const courseIdMatch = /\b(?:gsp|arc)\d+\b/i.exec(query || "");
          const courseId = courseIdMatch?.[0].toLowerCase() ?? null;
          const distinctiveWords = queryWords.filter((word) => word.length > 2);
          const looseMatches = validPosts.filter((post) => {
            const titleLower = post.title.toLowerCase();
            const slugLower = post.slug.toLowerCase();
            if (
              courseId &&
              (titleLower.includes(courseId) || slugLower.includes(courseId))
            ) {
              return true;
            }
            return distinctiveWords.some(
              (word) => titleLower.includes(word) || slugLower.includes(word),
            );
          });
          filteredPosts = looseMatches.length > 0 ? looseMatches : validPosts;
        }
      }

      if (import.meta.env.MODE === "development") {
        console.info(
          "[ApiClient] Filtered posts:",
          filteredPosts.length,
          filteredPosts.map((p) => p.title),
        );
      }

      // Return simple array of posts
      return filteredPosts.map((post) => ({
        id: typeof post._id === "string" ? post._id : "",
        title: post.title,
        slug: post.slug,
        url: post.slug,
        datePublished:
          typeof post.datePublished === "string" ? post.datePublished : "",
      }));
    } catch (error) {
      if (import.meta.env.MODE === "development") {
        console.error("[ApiClient] Error fetching posts:", error);
      }
      return [];
    }
  }

  return {
    fetchPostsOfPublication,
  };
})();

export default ApiClient;
