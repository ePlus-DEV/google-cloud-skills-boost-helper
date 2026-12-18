import type { ArcadeData, BadgeData, Account } from "../types";

/**
 * Service to handle exporting user data to CSV or JSON
 */
const ExportService = {
  /**
   * Export arcade data as JSON and trigger download
   */
  exportAsJSON(data: ArcadeData, filename = "arcade-data"): void {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      ...data,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    this.triggerDownload(blob, `${filename}.json`);
  },

  /**
   * Export badges as UTF-8 BOM CSV and trigger a browser download.
   *
   * @param badges - Earned badge entries to serialize into CSV rows.
   * @param filename - Base output filename without the `.csv` extension.
   */
  exportBadgesAsCSV(badges: BadgeData[], filename = "badges"): void {
    const headers = ["Title", "Date Earned", "Points", "Image URL"];
    const rows = badges.map((badge) => [
      this.escapeCsvField(badge.title),
      this.escapeCsvField(badge.dateEarned),
      String(badge.points),
      this.escapeCsvField(badge.imageURL),
    ]);

    const csv = `\uFEFF${[headers, ...rows].map((row) => row.join(",")).join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    this.triggerDownload(blob, `${filename}.csv`);
  },

  /**
   * Export full account data (all accounts) as JSON
   */
  exportAccountsAsJSON(accounts: Account[], filename = "all-accounts"): void {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      accounts: accounts.map((account) => ({
        name: account.name,
        nickname: account.nickname,
        profileUrl: account.profileUrl,
        createdAt: account.createdAt,
        lastUsed: account.lastUsed,
        facilitatorProgram: account.facilitatorProgram,
        arcadeData: account.arcadeData,
      })),
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    this.triggerDownload(blob, `${filename}.json`);
  },

  /**
   * Escape a CSV field value, guarding against formula injection (including leading whitespace,
   * tabs, and carriage returns) and RFC 4180 quoting rules.
   *
   * @param value - Raw cell value to sanitize for spreadsheet CSV output.
   * @returns Safely escaped CSV field string.
   */
  escapeCsvField(value: string): string {
    // Mitigate CSV/Formula injection across spreadsheet parsers even with leading whitespace,
    // tabs, or carriage returns before formula trigger characters.
    let safe = value;
    if (/^\s*[=+\-@]|^[\t\r]/.test(safe)) {
      safe = `'${safe}`;
    }

    if (/[",\n\r\t]/.test(safe)) {
      return `"${safe.replaceAll('"', '""')}"`;
    }
    return safe;
  },

  /**
   * Trigger a file download in the browser by attaching a temporary anchor element cleanly.
   *
   * @param blob - Serialized file payload to download.
   * @param filename - Suggested target filename including extension.
   */
  triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    const container = document.body || document.documentElement;
    container?.appendChild(anchor);
    try {
      anchor.click();
    } finally {
      anchor.remove();
      // Revoking synchronously can race the download start (notably on
      // Firefox) and silently truncate it — defer the cleanup.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }
  },
};

export default ExportService;
