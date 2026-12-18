import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const LOCALES_DIR = path.resolve(process.cwd(), "public/_locales");
const REQUIRED_UI_KEYS = [
  "changelogPageTitle",
  "descriptionEnableEplusSearch",
  "totalPoints",
  "totalLabel",
  "themeModalTitle",
  "themeModalSubtitle",
  "themeCustomPaletteTitle",
  "themeNameDark",
  "themeNameLight",
  "themeNameOcean",
  "themeNameSunset",
  "themeNameForest",
  "themeNameViolet",
  "themeNameMidnight",
  "themeNameRose",
  "themeNameCustom",
  "shortcutHint",
  "messageUpdateNotificationsEnabled",
  "messageUpdateNotificationsDisabled",
  "statusComingSoon",
  "descriptionPushNotificationsPlanned",
];

describe("Locale catalogs", () => {
  it("provides valid non-empty translations for all required UI keys across all 13 locales", () => {
    const locales = readdirSync(LOCALES_DIR).sort();
    expect(locales).toHaveLength(13);

    for (const locale of locales) {
      const filePath = path.join(LOCALES_DIR, locale, "messages.json");
      const catalog = JSON.parse(readFileSync(filePath, "utf8")) as Record<
        string,
        { message?: string }
      >;

      for (const key of REQUIRED_UI_KEYS) {
        const value = catalog[key]?.message;
        expect(value, `${locale}:${key}`).toBeTypeOf("string");
        expect(value?.trim().length, `${locale}:${key}`).toBeGreaterThan(0);
      }
    }
  });
});
