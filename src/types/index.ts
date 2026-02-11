/* ──────────────────────────────────────────────
   Wolf CRM — Shared Types
   ────────────────────────────────────────────── */

// User (CRM team member)
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
}


export type ShowFormat = 'spaces' | 'livestream' | 'recording';

export type ContentBlockStatus =
  | 'needs_guests'
  | 'partially_filled'
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'clipping'
  | 'published';

export type GuestLifecycleStage =
  | 'prospect'
  | 'contacted'
  | 'responded'
  | 'appeared'
  | 'retained'
  | 'advocate'
  | 'paused'
  | 'churned';

export type InviteStatus =
  | 'queued'
  | 'sent'
  | 'delivered'
  | 'accepted'
  | 'confirmed'
  | 'declined'
  | 'no_response';

export type LifecycleStage = GuestLifecycleStage;

export type GuestSource =
  | 'dm'
  | 'referral'
  | 'inbound'
  | 'manual'
  | 'intake_form'
  | 'conference'
  | 'drippy'
  | 'qr_code';

export type InviteChannel = 'dm' | 'x_dm' | 'email' | 'phone' | 'text' | 'in_person' | 'self_scheduled' | 'instagram' | 'linkedin';

export type QuickRating = 'fire' | 'solid' | 'meh' | 'no_rebook';

/* ──────────────────────────────────────────────
   New Types — Team Meeting Requests (Feb 10)
   ────────────────────────────────────────────── */

// Guest flag/blacklist system
export type GuestFlag = 'blacklisted' | 'red_flag' | 'caution' | 'none';

// Temperature check tags
export type TemperatureTag =
  | 'great_energy'
  | 'knowledgeable'
  | 'dead_energy'
  | 'toxic'
  | 'hard_to_schedule'
  | 'professional'
  | 'unpredictable';

// Partnership potential
export type PartnershipPotential =
  | 'affiliate'
  | 'client'
  | 'street_team'
  | 'sponsor'
  | 'collaborator'
  | 'none';

// Follower snapshot for growth tracking
export interface FollowerSnapshot {
  date: Date;
  count: number;
  source: 'first_contact' | 'pre_appearance' | 'post_appearance' | 'periodic';
  showId?: string;
  showName?: string;
}

// Post-show thank you tracking
export type ThankYouStatus = 'pending' | 'sent' | 'skipped';

export interface PostShowGuest {
  guestId: string;
  guestName: string;
  xHandle: string | null;
  thankYouStatus: ThankYouStatus;
  thankYouSentAt: Date | null;
  thankYouSentBy: string | null;
  personalNote: string | null;
}

export interface PostShowReminder {
  id: string;
  showName: string;
  showDate: Date;
  completedAt: Date;
  guests: PostShowGuest[];
}

// DM template categories
export type DmTemplateCategory = 'invite' | 'follow_up' | 'thank_you' | 'custom';

export interface DmTemplate {
  id: string;
  name: string;
  category: DmTemplateCategory;
  content: string;
}

// Active invite tracking (cross-team visibility)
export interface ActiveInvite {
  inviteId: string;
  guestId: string;
  guestName: string;
  guestHandle: string;
  sentBy: string;
  sentFromAccount: string;
  sentAt: Date;
  showName: string;
  showDate: Date;
  status: InviteStatus;
  channel: InviteChannel;
}

// Conversation entry for DM/email history per guest
export interface ConversationEntry {
  id: string;
  date: Date;
  fromAccount: string;
  channel: InviteChannel;
  direction: 'outbound' | 'inbound';
  messagePreview: string;
  sentBy: string;
}

// Follow-up queue items
export type FollowUpReason =
  | 'stale_contact'
  | 'no_response'
  | 'retention_reachout'
  | 'overdue_invite';

export interface FollowUpItem {
  guestId: string;
  guestName: string;
  xHandle: string | null;
  lastContactDate: Date | null;
  daysSinceContact: number;
  reason: FollowUpReason;
  reasonLabel: string;
  lifecycleStage: GuestLifecycleStage;
}

// Calendar guest reference (for content blocks)
export interface ContentBlockGuest {
  id: string;
  name: string;
  xHandle: string | null;
}

/* ──────────────────────────────────────────────
   Guest Interface
   ────────────────────────────────────────────── */

export interface Guest {
  id: string;
  name: string;
  xHandle: string | null;
  email: string | null;
  phone: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  followerCount: number | null;
  categoryTags: string[] | null;
  contentTypeFit: ShowFormat[] | string[] | null;
  availabilityDays: string[] | null;
  availabilityNotes: string | null;
  frequency: string | null;
  lifecycleStage: GuestLifecycleStage;
  pauseUntil: Date | null;
  pauseReason: string | null;
  source: GuestSource | null;
  qualityScore: number | null;
  responseRate: number | null;
  totalAppearances: number;
  lastAppearanceDate: Date | null;
  lastContactedDate: Date | null;
  dmsOpen: boolean | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;

  // ─── Region / Timezone ───
  region: string | null;
  timezone: string | null;

  // ─── Flag / Blacklist ───
  flag: GuestFlag;
  flagReason: string | null;
  flaggedBy: string | null;
  flaggedAt: Date | null;

  // ─── Temperature Tags ───
  temperatureTags: TemperatureTag[];

  // ─── Partnership Potential ───
  partnershipPotential: PartnershipPotential[];
  partnershipNotes: string | null;

  // ─── Invite Tracking ───
  lastInvitedBy: string | null;
  lastInvitedFromAccount: string | null;

  // ─── Follower Growth ───
  followerSnapshots: FollowerSnapshot[];
  followerCountAtFirstContact: number | null;

  // ─── Appearance Windows ───
  appearancesLast30Days: number;
  appearancesLast60Days: number;
  appearancesLast90Days: number;

  // ─── Rotation ───
  daysSinceLastAppearance: number | null;
  isRotationCandidate: boolean;

  // ─── Multi-Platform ───
  instagramHandle: string | null;
  linkedinUrl: string | null;

  // ─── Conversation / Communication ───
  communicationStyle: string | null;
  conversationHistory: ConversationEntry[];

  // ─── Watchlist ───
  watchlistNote: string | null;
  spottedBy: string | null;
  spottedAt: Date | null;
  spottedWhere: string | null;
}

// NextAuth type augmentation
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string | null;
    };
  }
}
