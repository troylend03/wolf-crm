import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  real,
  index,
} from "drizzle-orm/pg-core";

// ─── 1. Users ────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  passwordHash: text("password_hash"),
  role: text("role"), // admin | creator | ops
  xHandle: text("x_handle"),
  xOauthToken: text("x_oauth_token"),
  xOauthSecret: text("x_oauth_secret"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// ─── 2. Shows ────────────────────────────────────────────────────────────────

export const shows = pgTable("shows", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  color: text("color"), // hex color
  format: text("format"), // spaces | livestream | recording
  defaultHostIds: text("default_host_ids").array(),
  defaultDayOfWeek: text("default_day_of_week"),
  defaultTime: text("default_time"),
  defaultDurationMinutes: integer("default_duration_minutes"),
  guestSlots: integer("guest_slots"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Show = typeof shows.$inferSelect;
export type NewShow = typeof shows.$inferInsert;

// ─── 3. Guests ───────────────────────────────────────────────────────────────

export const guests = pgTable(
  "guests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    xHandle: text("x_handle").unique(),
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    bio: text("bio"),
    profileImageUrl: text("profile_image_url"),
    followerCount: integer("follower_count").default(0),
    categoryTags: text("category_tags").array(),
    contentTypeFit: text("content_type_fit").array(),
    availabilityDays: text("availability_days").array(),
    availabilityNotes: text("availability_notes"),
    frequency: text("frequency"),
    lifecycleStage: text("lifecycle_stage").default("prospect"),
    pauseUntil: timestamp("pause_until"),
    pauseReason: text("pause_reason"),
    source: text("source"),
    qualityScore: real("quality_score").default(5.0),
    responseRate: real("response_rate").default(0),
    totalAppearances: integer("total_appearances").default(0),
    lastAppearanceDate: timestamp("last_appearance_date"),
    lastContactedDate: timestamp("last_contacted_date"),
    dmsOpen: boolean("dms_open").default(true),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("guests_x_handle_idx").on(table.xHandle),
    index("guests_lifecycle_stage_idx").on(table.lifecycleStage),
  ],
);

export type Guest = typeof guests.$inferSelect;
export type NewGuest = typeof guests.$inferInsert;

// ─── 4. Content Blocks ──────────────────────────────────────────────────────

export const contentBlocks = pgTable(
  "content_blocks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    showId: uuid("show_id").references(() => shows.id),
    title: text("title"),
    date: text("date"), // date string (e.g. "2026-02-09")
    timeStart: timestamp("time_start"),
    timeEnd: timestamp("time_end"),
    hostIds: text("host_ids").array(),
    guestSlotsTotal: integer("guest_slots_total"),
    status: text("status").default("needs_guests"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("content_blocks_date_idx").on(table.date),
  ],
);

export type ContentBlock = typeof contentBlocks.$inferSelect;
export type NewContentBlock = typeof contentBlocks.$inferInsert;

// ─── 5. Invites ──────────────────────────────────────────────────────────────

export const invites = pgTable(
  "invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    guestId: uuid("guest_id").references(() => guests.id),
    contentBlockId: uuid("content_block_id").references(() => contentBlocks.id),
    invitedByUserId: uuid("invited_by_user_id").references(() => users.id),
    channel: text("channel"),
    messageSent: text("message_sent"),
    sentAt: timestamp("sent_at"),
    status: text("status").default("draft"),
    followUpCount: integer("follow_up_count").default(0),
    lastFollowUpAt: timestamp("last_follow_up_at"),
    nextFollowUpAt: timestamp("next_follow_up_at"),
    declineReason: text("decline_reason"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("invites_status_idx").on(table.status),
  ],
);

export type Invite = typeof invites.$inferSelect;
export type NewInvite = typeof invites.$inferInsert;

// ─── 6. Appearances ─────────────────────────────────────────────────────────

export const appearances = pgTable("appearances", {
  id: uuid("id").defaultRandom().primaryKey(),
  guestId: uuid("guest_id").references(() => guests.id),
  contentBlockId: uuid("content_block_id").references(() => contentBlocks.id),
  quickRating: text("quick_rating"),
  tags: text("tags").array(),
  taggedByUserId: uuid("tagged_by_user_id").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Appearance = typeof appearances.$inferSelect;
export type NewAppearance = typeof appearances.$inferInsert;

// ─── 7. Interactions ────────────────────────────────────────────────────────

export const interactions = pgTable("interactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  guestId: uuid("guest_id").references(() => guests.id),
  userId: uuid("user_id").references(() => users.id),
  type: text("type"),
  content: text("content"),
  inviteId: uuid("invite_id").references(() => invites.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Interaction = typeof interactions.$inferSelect;
export type NewInteraction = typeof interactions.$inferInsert;

// ─── 8. Premium Contacts ────────────────────────────────────────────────────

export const premiumContacts = pgTable("premium_contacts", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyName: text("company_name"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  status: text("status").default("prospect"),
  tags: text("tags").array(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type PremiumContact = typeof premiumContacts.$inferSelect;
export type NewPremiumContact = typeof premiumContacts.$inferInsert;

// ─── 9. Notifications ───────────────────────────────────────────────────────

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  type: text("type"),
  title: text("title"),
  body: text("body"),
  link: text("link"),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

// ─── 10. DM Templates ───────────────────────────────────────────────────────

export const dmTemplates = pgTable("dm_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  content: text("content"),
  showId: uuid("show_id").references(() => shows.id),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type DmTemplate = typeof dmTemplates.$inferSelect;
export type NewDmTemplate = typeof dmTemplates.$inferInsert;
