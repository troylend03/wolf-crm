/* ──────────────────────────────────────────────
   Wolf CRM — Shared Types
   ────────────────────────────────────────────── */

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

export type InviteChannel = 'dm' | 'x_dm' | 'email' | 'phone' | 'text' | 'in_person' | 'self_scheduled';

export type QuickRating = 'fire' | 'solid' | 'meh' | 'no_rebook';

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
}
