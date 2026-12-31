// Types for popup and options functionality

export interface CompletedBadge {
  badgeType?: string;
  type?: string;
}

export interface UserDetail {
  userName?: string;
  memberSince?: string;
  league?: string;
  points?: string;
  profileImage?: string;
  completedBadgeIds?: CompletedBadge[];
}

export interface FacilitatorMilestoneRule {
  id: string;
  games: number;
  skillBadges: number;
  basePoints: number;
  bonusPoints: number;
}

export interface FacilitatorApiMetadata {
  status?: string;
  verification?: string;
  startsAt?: string;
  endsAt?: string;
  skillBadges?: number;
  gameBadges?: number;
  triviaBadges?: number;
  estimatedMilestone?: string | null;
  estimatedBonusPoints?: number;
  milestoneBonusPoints?: number;
  bonusIncludedInTotal?: boolean;
  gamePoints?: number;
  skillPoints?: number;
  triviaPoints?: number;
  baseArcadePoints?: number;
  pointsAlreadyIncludedInArcadeTotal?: number;
  estimatedFacilitatorPoints?: number;
  bonusMilestoneEnabled?: boolean;
  bonusMilestoneConfirmation?: string;
  bonusMilestoneAvailablePoints?: number;
  bonusMilestoneCompleted?: boolean;
  bonusMilestonePoints?: number | null;
  bonusMilestoneStatus?: string;
  milestonePolicy?: string;
  milestones?: FacilitatorMilestoneRule[];
}

/** Server-owned scoring season metadata; absent in previously cached responses. */
export interface ArcadeSeasonMetadata {
  scoringRules?: { firstOnly: boolean; skillGroup: number; skillAward: number };
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  endsAtTimestamp: string;
  timezone: string;
  status: "scheduled" | "active" | "ended" | "paused";
  earningOpen: boolean;
  queryEnabled: boolean;
  visible: boolean;
  rulesetStatus: string;
  tiers: Array<{ points: number; league: string }>;
}

export interface ArcadeData {
  success?: boolean;
  season?: ArcadeSeasonMetadata;
  apiVersion?: number;
  userDetails?: UserDetail | UserDetail[]; // Support both single object and array
  arcadePoints?: {
    totalPoints?: number;
    gamePoints?: number;
    triviaPoints?: number;
    skillPoints?: number;
    specialPoints?: number;
    completionPoints?: number;
  };
  faciCounts?: {
    faciGame?: number;
    faciTrivia?: number;
    faciSkill?: number;
    faciCompletion?: number;
    completedFaciCount?: number;
    completedFaciSkillCount?: number;
    bonusMilestonePoints?: number;
  };
  // Canonical Arcade v2/v3 Facilitator contract.
  facilitator?: FacilitatorApiMetadata;
  // Deprecated legacy shape retained only so previously stored responses can
  // still be read safely. Current network requests do not consume this field.
  beta?: {
    facilitator?: FacilitatorApiMetadata;
    [key: string]: unknown;
  };
  totalArcadePoints?: number;
  badges?: BadgeData[];
  lastUpdated?: string;
}

export interface BadgeData {
  title: string;
  imageURL: string;
  dateEarned: string;
  points: number;
}

export interface Milestone {
  /** Normalized milestone shape loaded from Remote Config. */
  points: number;
  league: string;
  slots?: number;
  spotsLeft?: number;
}

export interface UIUpdateData {
  selector: string;
  value: string | number | null | undefined;
}

// New interfaces for multiple accounts support
export interface Account {
  id: string;
  name: string;
  nickname?: string;
  profileUrl: string;
  arcadeData?: ArcadeData;
  createdAt: string;
  lastUsed: string;
  isActive?: boolean;
  facilitatorProgram?: boolean;
}

export interface AccountsData {
  accounts: Record<string, Account>;
  activeAccountId: string | null;
  settings: {
    enableSearchFeature: boolean;
    enableEplusSearch?: boolean;
    preferredSearchEngine?: string;
    showBadge?: boolean;
    enableNotifications?: boolean;
  };
}

export interface CreateAccountOptions {
  name?: string;
  nickname?: string;
  profileUrl: string;
  arcadeData?: ArcadeData;
  facilitatorProgram?: boolean;
}

export interface StorageKeys {
  arcadeData: "local:arcadeData";
  urlProfile: "local:urlProfile";
  accountsData: "local:accountsData";
  enableSearchFeature: "local:enableSearchFeature";
  enableEplusSearch: "local:enableEplusSearch";
  preferredSearchEngine: "local:preferredSearchEngine";
}
