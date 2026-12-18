import type { ArcadeData } from "../types";
import AccountService from "./accountService";
import {
  calculateFacilitatorBonus,
  resetFacilitatorRulesToFallback,
  syncFacilitatorRulesFromApi,
} from "./facilitatorService";
import sendRuntimeMessage from "./runtimeMessage";
import { UI_COLORS } from "../utils/config";
import { canonicalizeProfileUrl } from "../utils/profileUrl";

/**
 * Service to handle storage operations
 * This service now acts as a compatibility layer for the new multi-account system
 */
const STORAGE_KEYS = {
  arcadeData: "local:arcadeData" as const,
  urlProfile: "local:urlProfile" as const,
  enableSearchFeature: "local:enableSearchFeature" as const,
  enableEplusSearch: "local:enableEplusSearch" as const,
  showBadge: "local:showBadge" as const,
  preferredSearchEngine: "local:preferredSearchEngine" as const,
  accountsData: "local:accountsData" as const,
  popupTheme: "local:popupTheme" as const,
};

/**
 * Retrieves the arcade data from storage.
 * Returns data for the currently active account or legacy data for backward compatibility.
 * @returns {Promise<ArcadeData | null>} The stored arcade data or null if not found.
 */
async function getArcadeData(): Promise<ArcadeData | null> {
  // Try to get from active account first
  const activeAccount = await AccountService.getActiveAccount();
  if (activeAccount?.arcadeData) {
    return activeAccount.arcadeData;
  }

  // Fallback to legacy storage for backward compatibility
  return await storage.getItem<ArcadeData>(STORAGE_KEYS.arcadeData);
}

/**
 * Saves the arcade data to storage.
 * Updates the active account's data or saves to legacy storage if no active account.
 * @param {ArcadeData} data - The arcade data to save.
 * @returns {Promise<void>}
 */
async function saveArcadeData(data: ArcadeData): Promise<void> {
  const updatedData = {
    ...data,
    lastUpdated: new Date().toISOString(),
  };

  // Hydrate API-provided milestone rules before calculating badge bonus.
  if (!syncFacilitatorRulesFromApi(updatedData.facilitator)) {
    resetFacilitatorRulesToFallback();
  }

  // Try to update active account first
  const activeAccount = await AccountService.getActiveAccount();
  if (activeAccount) {
    // include facilitator only when the active account has it enabled
    const includeFaci = Boolean(activeAccount.facilitatorProgram);
    const basePoints =
      updatedData.arcadePoints?.totalPoints ||
      updatedData.totalArcadePoints ||
      0;
    const facilitatorBonus =
      includeFaci &&
      updatedData.facilitator?.bonusIncludedInTotal !== true &&
      updatedData.faciCounts
        ? calculateFacilitatorBonus(updatedData.faciCounts)
        : 0;
    const finalTotalPoints = basePoints + facilitatorBonus;

    // Preserve the API snapshot. The derived toolbar score must not replace
    // arcadePoints.totalPoints: popup rendering would add the bonus again.
    await AccountService.updateAccountArcadeData(activeAccount.id, updatedData);
    // Update extension badge to show total points for the active account
    try {
      await updateExtensionBadge(finalTotalPoints);
    } catch (e) {
      // Non-fatal: do not block saving if badge update fails
      // eslint-disable-next-line no-console
      console.debug("Failed to update extension badge:", e);
    }
    return;
  }

  // Fallback to legacy storage for backward compatibility
  // For legacy storage we don't have account flags. Do a best-effort: include facilitator if faciCounts exists.
  const legacyBasePoints =
    updatedData.arcadePoints?.totalPoints || updatedData.totalArcadePoints || 0;
  const legacyFaciBonus =
    updatedData.facilitator?.bonusIncludedInTotal !== true &&
    updatedData.faciCounts
      ? calculateFacilitatorBonus(updatedData.faciCounts)
      : 0;
  const legacyFinalTotal = legacyBasePoints + legacyFaciBonus;

  // Keep the legacy snapshot as received so reopening the popup does not
  // compound previously applied Facilitator or Bonus Milestone points.
  await storage.setItem(STORAGE_KEYS.arcadeData, updatedData);
  // Also update extension badge for legacy storage
  try {
    await updateExtensionBadge(legacyFinalTotal);
  } catch (e) {
    // Non-fatal
    // eslint-disable-next-line no-console
    console.debug("Failed to update extension badge (legacy):", e);
  }
}

type ExtensionActionApi = {
  setBadgeText: (details: { text: string }) => void | Promise<void>;
  setBadgeBackgroundColor?: (details: {
    color: string;
  }) => void | Promise<void>;
};

/**
 * Resolve the browser or chrome extension action API when directly accessible.
 *
 * @returns Action API handle or null when unavailable in the current context.
 */
function resolveExtensionActionApi(): ExtensionActionApi | null {
  const root = globalThis as unknown as {
    browser?: { action?: ExtensionActionApi };
    chrome?: { action?: ExtensionActionApi };
  };
  if (
    root.browser?.action &&
    typeof root.browser.action.setBadgeText === "function"
  ) {
    return root.browser.action;
  }
  if (
    root.chrome?.action &&
    typeof root.chrome.action.setBadgeText === "function"
  ) {
    return root.chrome.action;
  }
  return null;
}

/**
 * Try to set extension action badge text and color, preferring the background
 * worker from UI pages and direct action APIs when running in the background.
 *
 * @param totalPoints - Calculated total points to display on the toolbar badge.
 */
async function updateExtensionBadge(totalPoints: number): Promise<void> {
  const enabled = await isBadgeDisplayEnabled();
  const color = UI_COLORS?.BADGE || "#FF6B00";

  // If badge display is disabled, request background to clear badge and return
  if (!enabled) {
    await clearBadge();
    return;
  }

  const text = formatBadgeText(totalPoints);

  try {
    // In UI contexts (document defined), delegate via runtime messaging first;
    // in the service worker (no document), call the action API directly because
    // runtime.sendMessage does not route back to the sender's own listener.
    if (typeof document !== "undefined") {
      try {
        const reply = await sendRuntimeMessage({
          type: "setBadge",
          text,
          color,
        });
        if (reply !== null) {
          console.debug("Requested badge update via runtime message:", text);
          return;
        }
      } catch (err) {
        console.debug(
          "sendRuntimeMessage failed to request badge update:",
          err,
        );
      }
    }

    const actionApi = resolveExtensionActionApi();
    if (actionApi) {
      try {
        await actionApi.setBadgeText({ text });
        if (actionApi.setBadgeBackgroundColor) {
          await actionApi.setBadgeBackgroundColor({ color });
        }
        console.debug("Extension badge updated directly via action API:", text);
        return;
      } catch (err) {
        console.debug("Action API failed to set badge:", err);
      }
    }

    console.debug(
      "No action API available to set extension badge. Badge text would be:",
      text,
    );
  } catch (e) {
    console.debug("Unexpected error while updating extension badge:", e);
  }
}

/**
 * Public helper to refresh the extension badge for the active account.
 * Falls back to legacy arcadeData storage when no active account exists yet.
 */
async function refreshBadgeForActiveAccount(): Promise<void> {
  try {
    const active = await AccountService.getActiveAccount();
    let arcade: ArcadeData | null = active?.arcadeData ?? null;
    let includeFacilitator = Boolean(active?.facilitatorProgram);

    if (!active) {
      arcade = await storage.getItem<ArcadeData>(STORAGE_KEYS.arcadeData);
      if (!arcade) {
        await clearBadge();
        return;
      }
      includeFacilitator = Boolean(arcade.faciCounts);
    }

    if (!syncFacilitatorRulesFromApi(arcade?.facilitator)) {
      resetFacilitatorRulesToFallback();
    }

    const basePoints =
      arcade?.arcadePoints?.totalPoints || arcade?.totalArcadePoints || 0;
    const faciBonus =
      includeFacilitator && arcade?.facilitator?.bonusIncludedInTotal !== true
        ? calculateFacilitatorBonus(arcade?.faciCounts)
        : 0;
    const finalPoints = (Number(basePoints) || 0) + (Number(faciBonus) || 0);

    await updateExtensionBadge(finalPoints);
  } catch (e) {
    // Non-fatal
    // eslint-disable-next-line no-console
    console.debug("Failed to refresh badge for active account:", e);
  }
}

/**
 * Clear the extension badge using the background helper, or fall back to
 * direct action APIs when running in the background or when messaging fails.
 */
async function clearBadge(): Promise<void> {
  try {
    if (typeof document !== "undefined") {
      try {
        const reply = await sendRuntimeMessage({ type: "clearBadge" });
        if (reply !== null) {
          return;
        }
      } catch (err) {
        console.debug("sendRuntimeMessage failed to request badge clear:", err);
      }
    }

    const actionApi = resolveExtensionActionApi();
    if (actionApi) {
      try {
        await actionApi.setBadgeText({ text: "" });
        return;
      } catch (err) {
        console.debug("Action API failed to clear badge:", err);
      }
    }
  } catch (e) {
    console.debug("Failed to clear extension badge:", e);
  }
}

/**
 * Format badge text safe for extension badge (max 4 chars) monotonically.
 *
 * @param n - Numeric total points to abbreviate.
 * @returns Compact non-negative badge label up to 4 characters.
 */
function formatBadgeText(n: number): string {
  const num = Math.max(0, Math.floor(Number(n) || 0));
  if (num <= 999) return String(num);
  if (num <= 999_999) return `${Math.floor(num / 1000)}k`;
  return "1M+";
}

/**
 * Lightweight local facilitator bonus computation used for badge when AccountService helper not exposed.
 */
// facilitator bonus calculations are provided by services/facilitatorService

/**
 * Retrieves the profile URL from storage.
 * Returns URL for the currently active account or legacy URL for backward compatibility.
 * @returns {Promise<string>} The stored profile URL or an empty string if not found.
 */
async function getProfileUrl(): Promise<string> {
  // Try to get from active account first
  const activeAccount = await AccountService.getActiveAccount();
  if (activeAccount?.profileUrl) {
    return activeAccount.profileUrl;
  }

  // Fallback to legacy storage for backward compatibility
  return (await storage.getItem<string>(STORAGE_KEYS.urlProfile)) || "";
}

/**
 * Saves the profile URL to storage.
 * Updates the active account's URL or saves to legacy storage if no active account.
 * @param {string} url - The profile URL to save.
 * @returns {Promise<void>}
 */
async function saveProfileUrl(url: string): Promise<void> {
  // Try to update active account first
  const activeAccount = await AccountService.getActiveAccount();
  if (activeAccount) {
    await AccountService.updateAccount(activeAccount.id, { profileUrl: url });
    return;
  }

  // Fallback to legacy storage for backward compatibility
  const canonical = canonicalizeProfileUrl(url) || url;
  await storage.setItem(STORAGE_KEYS.urlProfile, canonical);
}

/**
 * Initializes the profile URL by retrieving it from storage or falling back to the input element's value.
 * @param {HTMLInputElement} [inputElement] - Optional input element to use as a fallback for the profile URL.
 * @returns {Promise<string>} The profile URL from storage or the input element's value, or an empty string if none found.
 */
async function initializeProfileUrl(
  inputElement?: HTMLInputElement,
): Promise<string> {
  const storedUrl = await getProfileUrl();
  return storedUrl || inputElement?.value || "";
}

/**
 * Checks if the search feature is enabled in storage.
 * @returns {Promise<boolean>} True if enabled, false otherwise (defaults to true if not set).
 */
async function isSearchFeatureEnabled(): Promise<boolean> {
  // Try to get from new settings structure first
  try {
    const settings = await AccountService.getSettings();
    return settings.enableSearchFeature;
  } catch {
    // Fallback: log and default to true
    console.debug(
      "Failed to read search feature setting; defaulting to enabled",
    );
    return true;
  }
}

/**
 * Check if the ePlus search button should be shown. Defaults to true.
 */
async function isEplusSearchEnabled(): Promise<boolean> {
  try {
    const settings = await AccountService.getSettings();
    if (settings && typeof settings.enableEplusSearch === "boolean") {
      return settings.enableEplusSearch;
    }
  } catch {
    // ignore and fallback
  }

  try {
    const legacy = await storage.getItem<boolean>(
      STORAGE_KEYS.enableEplusSearch,
    );
    if (typeof legacy === "boolean") return legacy;
  } catch {
    // ignore and fallback
  }

  return true; // default to enabled
}

/**
 * Save ePlus search enabled/disabled to storage
 */
async function saveEplusSearchEnabled(enabled: boolean): Promise<void> {
  try {
    try {
      await AccountService.updateSettings({
        enableEplusSearch: Boolean(enabled),
      });
      return;
    } catch {
      // fallback
    }

    await storage.setItem(STORAGE_KEYS.enableEplusSearch, enabled);
  } catch (e) {
    console.debug("Failed to save ePlus search enabled setting:", e);
  }
}

/**
 * Get preferred search engine from settings or legacy storage.
 * Returns a string key like 'google', 'bing', 'yandex', 'brave', 'duckduckgo'.
 */
async function getPreferredSearchEngine(): Promise<string> {
  try {
    const settings = await AccountService.getSettings();
    if (settings?.preferredSearchEngine) {
      return settings.preferredSearchEngine as string;
    }
  } catch {
    // ignore and fallback
  }

  const legacy = await storage.getItem<string>(
    STORAGE_KEYS.preferredSearchEngine,
  );
  return legacy || "google";
}

/**
 * Save preferred search engine to account settings or fallback to legacy storage.
 */
async function savePreferredSearchEngine(engine: string): Promise<void> {
  try {
    await AccountService.updateSettings({ preferredSearchEngine: engine });
    return;
  } catch {
    // fallback
  }

  try {
    await storage.setItem(STORAGE_KEYS.preferredSearchEngine, engine);
  } catch (e) {
    console.debug("Failed to save preferred search engine:", e);
  }
}

/**
 * Get whether the extension should display the badge on the toolbar icon.
 * Defaults to true if not set.
 */
async function isBadgeDisplayEnabled(): Promise<boolean> {
  try {
    // Prefer the new multi-account settings structure if available
    try {
      const settings = await AccountService.getSettings();
      if (settings && typeof settings.showBadge === "boolean") {
        return settings.showBadge;
      }
    } catch {
      // ignore and fallback to legacy storage
    }

    // Fallback to legacy storage key; default to false (badge off)
    const result = await storage.getItem<boolean>(STORAGE_KEYS.showBadge);
    return result ?? false;
  } catch (e) {
    console.debug(
      "Failed to read badge display setting; defaulting to disabled",
      e,
    );
    return false;
  }
}

/**
 * Save badge display enabled/disabled to storage
 */
async function saveBadgeDisplayEnabled(enabled: boolean): Promise<void> {
  try {
    // Try to save into new accounts settings structure first
    try {
      await AccountService.updateSettings({ showBadge: Boolean(enabled) });
      return;
    } catch {
      // Fallback to legacy storage
    }

    await storage.setItem(STORAGE_KEYS.showBadge, enabled);
  } catch (e) {
    console.debug("Failed to save badge display setting:", e);
  }
}

/**
 * Saves the search feature enabled state to storage.
 * @param {boolean} enabled - Whether the search feature is enabled.
 * @returns {Promise<void>}
 */
async function saveSearchFeatureEnabled(enabled: boolean): Promise<void> {
  // Try to update new settings structure first
  try {
    await AccountService.updateSettings({ enableSearchFeature: enabled });
  } catch {
    // Fallback to legacy storage
    await storage.setItem(STORAGE_KEYS.enableSearchFeature, enabled);
  }
}

/**
 * Initialize migration from old storage format to new multi-account format
 * This should be called when the app starts
 */
async function initializeMigration(): Promise<void> {
  await AccountService.migrateExistingData();
  try {
    // Normalize and deduplicate existing accounts (canonicalize hosts and
    // collapse duplicates by profileId)
    await (AccountService as any).normalizeAccountsAndDeduplicate();
  } catch (e) {
    console.debug("Account normalization/deduplication failed:", e);
  }
}

const StorageService = {
  getArcadeData,
  saveArcadeData,
  getProfileUrl,
  saveProfileUrl,
  initializeProfileUrl,
  isSearchFeatureEnabled,
  getPreferredSearchEngine,
  savePreferredSearchEngine,
  isEplusSearchEnabled,
  saveEplusSearchEnabled,
  isBadgeDisplayEnabled,
  saveBadgeDisplayEnabled,
  saveSearchFeatureEnabled,
  initializeMigration,
  refreshBadgeForActiveAccount,
};

export default StorageService;
