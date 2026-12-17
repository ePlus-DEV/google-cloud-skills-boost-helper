import type {
  Account,
  AccountsData,
  ArcadeData,
  CreateAccountOptions,
} from "../types";
import { extractProfileId, canonicalizeProfileUrl } from "../utils/profileUrl";

/**
 * Queue write transactions against local:accountsData to prevent lost updates
 * when concurrent callers read, modify, and write account records.
 */
let accountMutationQueue: Promise<void> = Promise.resolve();

/**
 * Serialize an account storage read-modify-write mutation behind prior pending writes.
 *
 * @param operation - Async storage mutation returning a result value.
 * @returns Promise resolving or rejecting with the operation outcome.
 */
function serializeAccountMutation<T>(operation: () => Promise<T>): Promise<T> {
  const nextOperation = accountMutationQueue.then(operation, operation);
  accountMutationQueue = nextOperation.then(
    () => undefined,
    () => undefined,
  );
  return nextOperation;
}

/**
 * Parse and validate the top-level structure of an imported accounts JSON string.
 *
 * @param jsonData - Raw JSON string supplied by account import.
 * @returns Parsed `AccountsData` structure containing an `accounts` map.
 * @throws Error when JSON is malformed or missing a valid `accounts` object.
 */
function parseValidatedAccountsPayload(jsonData: string): AccountsData {
  const importedData = JSON.parse(jsonData) as AccountsData;
  if (
    !importedData ||
    typeof importedData !== "object" ||
    !importedData.accounts ||
    typeof importedData.accounts !== "object" ||
    Array.isArray(importedData.accounts)
  ) {
    throw new Error("Invalid accounts data structure");
  }
  return importedData;
}

/**
 * Build a lookup map keyed by canonical profile ID and lowercased profile URL.
 *
 * @param accounts - Record of existing stored accounts.
 * @returns Lookup map matching incoming profiles against existing entries.
 */
function buildExistingAccountLookup(
  accounts: Record<string, Account>,
): Map<string, Account> {
  const existingByKey = new Map<string, Account>();
  for (const existing of Object.values(accounts)) {
    if (!existing?.profileUrl) continue;
    const profileId = extractProfileId(existing.profileUrl);
    if (profileId) existingByKey.set(`id:${profileId}`, existing);
    existingByKey.set(`url:${existing.profileUrl.toLowerCase()}`, existing);
  }
  return existingByKey;
}

/**
 * Type guard checking whether an imported entry has required non-empty name and URL fields.
 *
 * @param candidate - Unknown record from imported `accounts` map.
 * @returns True when `candidate` contains valid `name` and `profileUrl` strings.
 */
function isValidImportAccountCandidate(
  candidate: unknown,
): candidate is Account {
  if (!candidate || typeof candidate !== "object") return false;
  const record = candidate as Partial<Account>;
  return (
    typeof record.name === "string" &&
    Boolean(record.name.trim()) &&
    typeof record.profileUrl === "string" &&
    Boolean(record.profileUrl.trim())
  );
}

/**
 * Copy missing Arcade data and nickname from an imported duplicate onto the existing account.
 *
 * @param existingAccount - Currently stored account matching the same profile.
 * @param importedAccount - Imported account record carrying fallback metadata.
 */
function mergeDuplicateImportedAccount(
  existingAccount: Account,
  importedAccount: Account,
): void {
  if (!existingAccount.arcadeData && importedAccount.arcadeData) {
    existingAccount.arcadeData = importedAccount.arcadeData;
  }
  if (!existingAccount.nickname && importedAccount.nickname) {
    existingAccount.nickname = importedAccount.nickname;
  }
}

/**
 * Construct a normalized account record ready for persistence from an imported entry.
 *
 * @param newId - Newly generated unique account ID.
 * @param importedAccount - Validated imported account entry.
 * @param canonicalUrl - Canonicalized Skills Boost profile URL.
 * @param timestamp - Fallback ISO timestamp for missing audit dates.
 * @returns Normalized `Account` object.
 */
function buildImportedAccountRecord(
  newId: string,
  importedAccount: Account,
  canonicalUrl: string,
  timestamp: string,
): Account {
  const createdAt =
    typeof importedAccount.createdAt === "string" && importedAccount.createdAt
      ? importedAccount.createdAt
      : timestamp;
  const lastUsed =
    typeof importedAccount.lastUsed === "string" && importedAccount.lastUsed
      ? importedAccount.lastUsed
      : timestamp;
  return {
    ...importedAccount,
    id: newId,
    name: importedAccount.name.trim(),
    profileUrl: canonicalUrl,
    facilitatorProgram: importedAccount.facilitatorProgram ?? true,
    createdAt,
    lastUsed,
  };
}

/**
 * Merge validated imported accounts into the cloned `AccountsData` payload while avoiding duplicates.
 *
 * @param mergedData - Target accounts container updated in place.
 * @param importedAccounts - Raw accounts dictionary from import JSON.
 * @param generateAccountId - Callback creating unique IDs for newly added accounts.
 * @returns Number of valid accounts imported or merged.
 */
function mergeImportedAccountsIntoData(
  mergedData: AccountsData,
  importedAccounts: Record<string, Account>,
  generateAccountId: () => string,
): number {
  const existingByKey = buildExistingAccountLookup(mergedData.accounts);
  const now = new Date().toISOString();
  let importedCount = 0;

  for (const rawAccount of Object.values(importedAccounts)) {
    if (!isValidImportAccountCandidate(rawAccount)) continue;

    const canonicalUrl =
      canonicalizeProfileUrl(rawAccount.profileUrl) ||
      rawAccount.profileUrl.trim();
    const profileId = extractProfileId(canonicalUrl);
    const duplicate =
      (profileId ? existingByKey.get(`id:${profileId}`) : undefined) ??
      existingByKey.get(`url:${canonicalUrl.toLowerCase()}`);

    if (duplicate) {
      mergeDuplicateImportedAccount(duplicate, rawAccount);
      importedCount++;
      continue;
    }

    const newId = generateAccountId();
    const normalizedAccount = buildImportedAccountRecord(
      newId,
      rawAccount,
      canonicalUrl,
      now,
    );
    mergedData.accounts[newId] = normalizedAccount;
    if (profileId) existingByKey.set(`id:${profileId}`, normalizedAccount);
    existingByKey.set(`url:${canonicalUrl.toLowerCase()}`, normalizedAccount);
    importedCount++;
  }

  return importedCount;
}

/**
 * Service to handle multiple accounts management
 */
const AccountService = {
  /**
   * Generate a unique account ID
   */
  generateAccountId(): string {
    // Use Web Crypto API (available in browsers) for cryptographically secure random bytes
    // 9 bytes encoded in base64url yields 12 chars, similar to previous output length
    const randomBytes = new Uint8Array(9);
    crypto.getRandomValues(randomBytes);

    // Convert to base64url format
    const base64 = btoa(String.fromCharCode(...randomBytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");

    return `account_${Date.now()}_${base64}`;
  },

  /**
   * Get all accounts data from storage
   */
  async getAccountsData(): Promise<AccountsData> {
    const data = await storage.getItem<AccountsData>("local:accountsData");
    if (!data) {
      return {
        accounts: {},
        activeAccountId: null,
        settings: {
          enableSearchFeature: true,
          // default to false (badge off) for new installs unless migrated value exists
          showBadge: false,
          // preferredSearchEngine can be: 'google', 'bing', 'yandex', 'brave', 'duckduckgo'
          preferredSearchEngine: "google",
        },
      };
    }

    // Migration: Add facilitatorProgram property to existing accounts
    let needsUpdate = false;
    for (const accountId in data.accounts) {
      const account = data.accounts[accountId];
      if (account.facilitatorProgram === undefined) {
        account.facilitatorProgram = true; // Default to true for existing accounts
        needsUpdate = true;
      }
    }

    // Save updated data if migration was needed
    if (needsUpdate) {
      await this.saveAccountsData(data);
    }

    return data;
  },

  /**
   * No-op touch to create apply_patch context (will follow with real updates).
   */
  /**
   * Save accounts data to storage
   */
  async saveAccountsData(data: AccountsData): Promise<void> {
    await storage.setItem("local:accountsData", data);
  },

  /**
   * Get all accounts
   */
  async getAllAccounts(): Promise<Account[]> {
    const data = await this.getAccountsData();
    return Object.values(data.accounts).sort(
      (a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime(),
    );
  },

  /**
   * Get active account
   */
  async getActiveAccount(): Promise<Account | null> {
    const data = await this.getAccountsData();
    if (!data.activeAccountId || !data.accounts[data.activeAccountId]) {
      return null;
    }
    return data.accounts[data.activeAccountId];
  },

  /**
   * Set active account
   *
   * @param accountId - Identifier of the account to mark active.
   * @returns True when the account existed and was activated, otherwise false.
   */
  setActiveAccount(accountId: string): Promise<boolean> {
    return serializeAccountMutation(async () => {
      const data = await this.getAccountsData();
      if (!data.accounts[accountId]) {
        return false;
      }

      // Update last used time for the account
      data.accounts[accountId].lastUsed = new Date().toISOString();
      data.activeAccountId = accountId;

      await this.saveAccountsData(data);
      return true;
    });
  },

  /**
   * Check if an account with the same profile URL already exists
   */
  async isAccountExists(profileUrl: string): Promise<Account | null> {
    const data = await this.getAccountsData();
    const accounts = Object.values(data.accounts);

    const normalizedUrl = profileUrl.toLowerCase();
    const providedProfileId = extractProfileId(profileUrl);

    // First try exact URL match (case-insensitive)
    let existingAccount = accounts.find(
      (account) =>
        account.profileUrl &&
        account.profileUrl.toLowerCase() === normalizedUrl,
    );

    if (existingAccount) return existingAccount || null;

    // If provided URL contains a profileId, try matching by profileId
    if (providedProfileId) {
      existingAccount = accounts.find((account) => {
        if (!account.profileUrl) return false;
        try {
          const acctProfileId = extractProfileId(account.profileUrl);
          return acctProfileId !== null && acctProfileId === providedProfileId;
        } catch {
          return false;
        }
      });
      if (existingAccount) return existingAccount || null;
    }

    return null;
  },

  /**
   * Create a new account
   *
   * @param options - Profile URL, display name, and optional initial snapshot.
   * @returns Newly created and persisted account record.
   * @throws When an account with the same URL or profile ID already exists.
   */
  createAccount(options: CreateAccountOptions): Promise<Account> {
    return serializeAccountMutation(async () => {
      const canonicalUrl = options.profileUrl
        ? canonicalizeProfileUrl(options.profileUrl) || options.profileUrl
        : options.profileUrl;

      const existingAccount = canonicalUrl
        ? await this.isAccountExists(canonicalUrl)
        : await this.isAccountExists(options.profileUrl);
      if (existingAccount) {
        throw new Error(
          `Account with this URL already exists: "${existingAccount.name}"`,
        );
      }

      const accountId = this.generateAccountId();
      const now = new Date().toISOString();

      // Extract name from profile URL if not provided
      let accountName = options.name;
      if (!accountName && options.profileUrl) {
        try {
          const url = new URL(options.profileUrl);
          const pathParts = url.pathname.split("/");
          const profilePart = pathParts.find((part) =>
            part.includes("profile"),
          );
          if (profilePart) {
            accountName = `Profile ${
              pathParts[pathParts.indexOf(profilePart) + 1]?.substring(0, 8) ||
              accountId.slice(-6)
            }`;
          } else {
            accountName = `Account ${accountId.slice(-6)}`;
          }
        } catch {
          accountName = `Account ${accountId.slice(-6)}`;
        }
      }

      const account: Account = {
        id: accountId,
        name: accountName || `Account ${accountId.slice(-6)}`,
        nickname: options.nickname,
        profileUrl: canonicalUrl || options.profileUrl,
        arcadeData: options.arcadeData,
        createdAt: now,
        lastUsed: now,
        facilitatorProgram: options.facilitatorProgram ?? true,
      };

      const data = await this.getAccountsData();
      data.accounts[accountId] = account;

      // Set as active if it's the first account
      if (!data.activeAccountId) {
        data.activeAccountId = accountId;
      }

      await this.saveAccountsData(data);
      return account;
    });
  },

  /**
   * Update an existing account
   *
   * @param accountId - Identifier of the account to update.
   * @param updates - Partial account fields to apply.
   * @returns True when the account existed and was saved, otherwise false.
   */
  updateAccount(
    accountId: string,
    updates: Partial<Account>,
  ): Promise<boolean> {
    return serializeAccountMutation(async () => {
      const data = await this.getAccountsData();
      if (!data.accounts[accountId]) {
        return false;
      }

      // Prevent updates from mutating the map key identity.
      const updated = {
        ...data.accounts[accountId],
        ...updates,
        id: accountId,
      };
      if (updates.profileUrl) {
        const canonical = canonicalizeProfileUrl(updates.profileUrl);
        updated.profileUrl = canonical || updates.profileUrl;
      }
      updated.lastUsed = new Date().toISOString();

      data.accounts[accountId] = updated;

      await this.saveAccountsData(data);
      return true;
    });
  },

  /**
   * Update account's arcade data
   */
  updateAccountArcadeData(
    accountId: string,
    arcadeData: ArcadeData,
  ): Promise<boolean> {
    return this.updateAccount(accountId, { arcadeData });
  },

  /**
   * Delete an account
   *
   * @param accountId - Identifier of the account to remove.
   * @returns True when the account existed and was deleted, otherwise false.
   */
  deleteAccount(accountId: string): Promise<boolean> {
    return serializeAccountMutation(async () => {
      const data = await this.getAccountsData();
      if (!data.accounts[accountId]) {
        return false;
      }

      Reflect.deleteProperty(data.accounts, accountId);

      // If deleted account was active, select the most recently used remaining account.
      if (data.activeAccountId === accountId) {
        const remainingAccounts = Object.values(data.accounts).sort(
          (first, second) =>
            new Date(second.lastUsed).getTime() -
            new Date(first.lastUsed).getTime(),
        );
        data.activeAccountId =
          remainingAccounts.length > 0 ? remainingAccounts[0].id : null;
      }

      await this.saveAccountsData(data);
      return true;
    });
  },

  /**
   * Get account by ID
   */
  async getAccountById(accountId: string): Promise<Account | null> {
    const data = await this.getAccountsData();
    return data.accounts[accountId] || null;
  },

  /**
   * Search accounts by name or nickname
   */
  async searchAccounts(query: string): Promise<Account[]> {
    const accounts = await this.getAllAccounts();
    const searchTerm = query.toLowerCase();

    return accounts.filter(
      (account) =>
        account.name.toLowerCase().includes(searchTerm) ||
        (account.nickname &&
          account.nickname.toLowerCase().includes(searchTerm)) ||
        account.profileUrl.toLowerCase().includes(searchTerm),
    );
  },

  /**
   * Migrate existing single account data to new multi-account structure
   */
  async migrateExistingData(): Promise<void> {
    // Check if we already have accounts data
    const existingAccountsData =
      await storage.getItem<AccountsData>("local:accountsData");
    if (existingAccountsData) {
      return; // Already migrated
    }

    // Get old format data (all reads are independent)
    const [oldProfileUrl, oldArcadeData, oldSearchFeature, oldShowBadge] =
      await Promise.all([
        storage.getItem<string>("local:urlProfile"),
        storage.getItem<ArcadeData>("local:arcadeData"),
        storage.getItem<boolean>("local:enableSearchFeature"),
        storage.getItem<boolean>("local:showBadge"),
      ]);

    // Create new accounts data structure
    const accountsData: AccountsData = {
      accounts: {},
      activeAccountId: null,
      settings: {
        enableSearchFeature:
          oldSearchFeature !== null ? oldSearchFeature : true,
        // preserve legacy showBadge if it exists, otherwise default false
        showBadge: oldShowBadge !== null ? oldShowBadge : false,
      },
    };

    // If there was old data, create an account from it
    if (oldProfileUrl) {
      const account = this.createAccountFromOldData(
        oldProfileUrl,
        oldArcadeData || undefined,
      );
      accountsData.accounts[account.id] = account;
      accountsData.activeAccountId = account.id;
    }

    // Save new structure
    await this.saveAccountsData(accountsData);

    // Clean up old keys (optional - keep for backward compatibility)
    // await storage.removeItem("local:urlProfile");
    // await storage.removeItem("local:arcadeData");
    // await storage.removeItem("local:enableSearchFeature");
  },

  /**
   * Extract user details from ArcadeData (handle both array and object format)
   */
  extractUserDetails(arcadeData?: ArcadeData) {
    if (!arcadeData?.userDetails) return null;

    if (Array.isArray(arcadeData.userDetails)) {
      return arcadeData.userDetails[0] || null;
    }

    return arcadeData.userDetails;
  },

  /**
   * Create account from old data format
   */
  createAccountFromOldData(
    profileUrl: string,
    arcadeData?: ArcadeData,
  ): Account {
    const accountId = this.generateAccountId();
    const now = new Date().toISOString();

    let accountName = "Tài khoản chính";
    const userDetail = this.extractUserDetails(arcadeData);
    if (userDetail?.userName) {
      accountName = userDetail.userName;
    }

    const canonical = canonicalizeProfileUrl(profileUrl) || profileUrl;

    return {
      id: accountId,
      name: accountName,
      profileUrl: canonical,
      arcadeData,
      createdAt: now,
      lastUsed: now,
    };
  },

  /**
   * Normalize existing accounts: canonicalize profileUrl hosts and deduplicate
   * accounts that refer to the same profileId.
   *
   * Strategy:
   * - For each account, attempt to canonicalize its profileUrl and update it.
   * - Group accounts by extracted profileId. For groups with multiple accounts,
   *   keep the account with the most recent `lastUsed` and merge arcadeData if
   *   the keeper lacks it; delete the others.
   * - Persist only when at least one change was made to avoid storage churn.
   */
  normalizeAccountsAndDeduplicate(): Promise<void> {
    return serializeAccountMutation(async () => {
      const data = await this.getAccountsData();
      const accounts = data.accounts;
      let changed = false;

      // First, canonicalize profileUrl for each account if possible
      for (const id of Object.keys(accounts)) {
        const acct = accounts[id];
        if (!acct || !acct.profileUrl) continue;
        try {
          const canonical = canonicalizeProfileUrl(acct.profileUrl);
          if (canonical && canonical !== acct.profileUrl) {
            acct.profileUrl = canonical;
            changed = true;
          }
        } catch {
          // non-fatal: skip
        }
      }

      // Group by profileId
      const groups: Record<string, string[]> = {};
      for (const id of Object.keys(accounts)) {
        const acct = accounts[id];
        if (!acct || !acct.profileUrl) continue;
        const pid = extractProfileId(acct.profileUrl);
        if (!pid) continue;
        if (!groups[pid]) groups[pid] = [];
        groups[pid].push(id);
      }

      // Deduplicate groups with more than one account
      for (const pid of Object.keys(groups)) {
        const ids = groups[pid];
        if (ids.length <= 1) continue;

        // Choose keeper: account with latest lastUsed
        ids.sort((a, b) => {
          const la = new Date(accounts[a].lastUsed).getTime();
          const lb = new Date(accounts[b].lastUsed).getTime();
          return lb - la; // descending -> first is newest
        });

        const keeperId = ids[0];
        const keeper = accounts[keeperId];

        // Merge arcadeData if keeper missing and another has
        for (let i = 1; i < ids.length; i++) {
          const otherId = ids[i];
          const other = accounts[otherId];
          if (!other) continue;
          if (!keeper.arcadeData && other.arcadeData) {
            keeper.arcadeData = other.arcadeData;
          }
          // If keeper has no nickname but other has, prefer other
          if (!keeper.nickname && other.nickname) {
            keeper.nickname = other.nickname;
          }
          // Remove the duplicate account
          Reflect.deleteProperty(accounts, otherId);
          changed = true;
          // If deleted account was active, set keeper as active
          if (data.activeAccountId === otherId) {
            data.activeAccountId = keeperId;
          }
        }
      }

      if (changed) {
        await this.saveAccountsData(data);
      }
    });
  },

  /**
   * Export accounts data
   */
  async exportAccounts(): Promise<string> {
    const data = await this.getAccountsData();
    return JSON.stringify(data, null, 2);
  },

  /**
   * Import accounts data while validating record structure and avoiding duplicates.
   *
   * @param jsonData - Serialized AccountsData JSON payload.
   * @returns True when import succeeded, otherwise false.
   */
  importAccounts(jsonData: string): Promise<boolean> {
    return serializeAccountMutation(async () => {
      try {
        const importedData = parseValidatedAccountsPayload(jsonData);
        const currentData = await this.getAccountsData();
        const importedSettings =
          importedData.settings && typeof importedData.settings === "object"
            ? importedData.settings
            : {};
        const mergedData: AccountsData = {
          accounts: { ...currentData.accounts },
          activeAccountId: currentData.activeAccountId,
          settings: { ...currentData.settings, ...importedSettings },
        };

        const importedCount = mergeImportedAccountsIntoData(
          mergedData,
          importedData.accounts,
          () => this.generateAccountId(),
        );

        if (
          importedCount === 0 &&
          Object.keys(importedData.accounts).length > 0
        ) {
          throw new Error("No valid account records found in import payload");
        }

        // Ensure an active account exists after import (e.g. fresh install restore)
        if (!mergedData.activeAccountId) {
          const accountIds = Object.keys(mergedData.accounts);
          mergedData.activeAccountId =
            accountIds.length > 0 ? accountIds[0] : null;
        }

        await this.saveAccountsData(mergedData);
        return true;
      } catch (error) {
        console.error("Error importing accounts:", error);
        return false;
      }
    });
  },

  /**
   * Get settings
   */
  async getSettings(): Promise<AccountsData["settings"]> {
    const data = await this.getAccountsData();
    return data.settings;
  },

  /**
   * Update settings
   *
   * @param settings - Partial global settings to merge and persist.
   */
  updateSettings(settings: Partial<AccountsData["settings"]>): Promise<void> {
    return serializeAccountMutation(async () => {
      const data = await this.getAccountsData();
      data.settings = { ...data.settings, ...settings };
      await this.saveAccountsData(data);
    });
  },
};

export default AccountService;
