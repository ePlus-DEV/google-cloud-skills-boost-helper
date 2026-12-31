import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const contentScript = readFileSync(
  resolve(root, "entrypoints/arcade-access-code.content.ts"),
  "utf8",
);
const backgroundScript = readFileSync(
  resolve(root, "entrypoints/background.ts"),
  "utf8",
);

describe("Arcade code assistant Join re-lookup", () => {
  it("re-looks up when the Join dialog opens without an active code", () => {
    expect(contentScript).toContain("requestForcedLookupWhenCodeMissing()");
    expect(contentScript).toContain(
      "lookupSuggestionForGame(currentGameId, true)",
    );
    expect(contentScript).toContain("forceRefresh,");
    // The click handler must not bail out before scheduling dialog scans.
    expect(contentScript).not.toContain("if (!activeCode()) return;");
  });

  it("throttles and deduplicates forced lookups in the content script", () => {
    expect(contentScript).toContain("now - lastForcedLookupAt < 15_000");
    expect(contentScript).toContain(
      "if (lookupInFlightGameId === targetGameId) return;",
    );
  });

  it("only accepts an explicit boolean forceRefresh in the background", () => {
    expect(backgroundScript).toContain(
      "forceRefresh: request.forceRefresh === true",
    );
  });
});
