// Re-export all schema types
export type {
  User,
  NewUser,
  Show,
  NewShow,
  Guest,
  NewGuest,
  ContentBlock,
  NewContentBlock,
  Invite,
  NewInvite,
  Appearance,
  NewAppearance,
  Interaction,
  NewInteraction,
  PremiumContact,
  NewPremiumContact,
  Notification,
  NewNotification,
  DmTemplate,
  NewDmTemplate,
} from "@/db/schema";

// UI-specific types
export type QuickRating = "fire" | "solid" | "meh" | "no_rebook";

export type LifecycleStage =
  | "prospect"
  | "contacted"
  | "responded"
  | "appeared"
  | "retained"
  | "advocate"
  | "paused";

export type ContentBlockStatus =
  | "needs_guests"
  | "partially_filled"
  | "scheduled"
  | "live"
  | "completed"
  | "clipping"
  | "published";

export type InviteStatus =
  | "draft"
  | "sent"
  | "delivered"
  | "read"
  | "responded"
  | "confirmed"
  | "declined"
  | "no_response";

export type ShowFormat = "spaces" | "livestream" | "recording";

export type UserRole = "admin" | "creator" | "ops";

export type InviteChannel =
  | "x_dm"
  | "email"
  | "text"
  | "in_person"
  | "self_scheduled";

export type NotificationType =
  | "guest_confirmed"
  | "guest_declined"
  | "follow_up_needed"
  | "open_slots"
  | "show_starting";

export interface GuestScore {
  guestId: string;
  totalScore: number;
  categoryMatch: number;
  qualityPoints: number;
  recencyPoints: number;
  responsePoints: number;
  followerPoints: number;
}
