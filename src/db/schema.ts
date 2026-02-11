import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  real,
  timestamp,
  date,
  jsonb,
} from 'drizzle-orm/pg-core';

// ─── 1. Users ───────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  lastLoginAt: timestamp('last_login_at'),
});

// ─── 2. Shows ───────────────────────────────────────────────────────────────────

export const shows = pgTable('shows', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  color: varchar('color', { length: 7 }).notNull().default('#0E61FC'),
  format: varchar('format', { length: 20 }).notNull().default('spaces'),
  defaultDayOfWeek: jsonb('default_day_of_week').$type<string[]>().notNull().default(['Mon']),
  defaultTime: varchar('default_time', { length: 5 }).notNull().default('09:00'),
  defaultDurationMinutes: integer('default_duration_minutes').notNull().default(60),
  guestSlots: integer('guest_slots').notNull().default(4),
  active: boolean('active').notNull().default(true),
  createdById: uuid('created_by_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── 3. Guests ──────────────────────────────────────────────────────────────────

export const guests = pgTable('guests', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  xHandle: text('x_handle'),
  email: text('email'),
  phone: text('phone'),
  bio: text('bio'),
  profileImageUrl: text('profile_image_url'),
  followerCount: integer('follower_count'),
  categoryTags: jsonb('category_tags').$type<string[]>().default([]),
  contentTypeFit: jsonb('content_type_fit').$type<string[]>().default([]),
  temperatureTags: jsonb('temperature_tags').$type<string[]>().default([]),
  partnershipPotential: jsonb('partnership_potential').$type<string[]>().default([]),
  partnershipNotes: text('partnership_notes'),
  availabilityDays: jsonb('availability_days').$type<string[]>().default([]),
  availabilityNotes: text('availability_notes'),
  frequency: varchar('frequency', { length: 50 }),
  lifecycleStage: varchar('lifecycle_stage', { length: 20 }).notNull().default('prospect'),
  pauseUntil: timestamp('pause_until'),
  pauseReason: text('pause_reason'),
  source: varchar('source', { length: 20 }),
  qualityScore: real('quality_score'),
  responseRate: real('response_rate'),
  totalAppearances: integer('total_appearances').notNull().default(0),
  lastAppearanceDate: timestamp('last_appearance_date'),
  lastContactedDate: timestamp('last_contacted_date'),
  dmsOpen: boolean('dms_open'),
  notes: text('notes'),
  region: varchar('region', { length: 100 }),
  timezone: varchar('timezone', { length: 100 }),
  flag: varchar('flag', { length: 20 }).notNull().default('none'),
  flagReason: text('flag_reason'),
  flaggedById: uuid('flagged_by_id').references(() => users.id),
  flaggedAt: timestamp('flagged_at'),
  lastInvitedById: uuid('last_invited_by_id').references(() => users.id),
  lastInvitedFromAccount: text('last_invited_from_account'),
  followerSnapshots: jsonb('follower_snapshots').$type<any[]>().default([]),
  followerCountAtFirstContact: integer('follower_count_at_first_contact'),
  instagramHandle: text('instagram_handle'),
  linkedinUrl: text('linkedin_url'),
  communicationStyle: text('communication_style'),
  conversationHistory: jsonb('conversation_history').$type<any[]>().default([]),
  watchlistNote: text('watchlist_note'),
  spottedById: uuid('spotted_by_id').references(() => users.id),
  spottedAt: timestamp('spotted_at'),
  spottedWhere: text('spotted_where'),
  createdById: uuid('created_by_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── 4. Content Blocks ──────────────────────────────────────────────────────────

export const contentBlocks = pgTable('content_blocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  showId: uuid('show_id').references(() => shows.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  scheduledDate: date('scheduled_date').notNull(),
  scheduledTime: varchar('scheduled_time', { length: 5 }).notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(60),
  status: varchar('status', { length: 20 }).notNull().default('needs_guests'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── 5. Invites ─────────────────────────────────────────────────────────────────

export const invites = pgTable('invites', {
  id: uuid('id').primaryKey().defaultRandom(),
  guestId: uuid('guest_id').references(() => guests.id).notNull(),
  contentBlockId: uuid('content_block_id').references(() => contentBlocks.id),
  showName: varchar('show_name', { length: 255 }).notNull(),
  showDate: timestamp('show_date').notNull(),
  channel: varchar('channel', { length: 20 }).notNull().default('x_dm'),
  status: varchar('status', { length: 20 }).notNull().default('queued'),
  sentById: uuid('sent_by_id').references(() => users.id).notNull(),
  sentFromAccount: varchar('sent_from_account', { length: 255 }).notNull(),
  message: text('message'),
  sentAt: timestamp('sent_at'),
  respondedAt: timestamp('responded_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── 6. Appearances ─────────────────────────────────────────────────────────────

export const appearances = pgTable('appearances', {
  id: uuid('id').primaryKey().defaultRandom(),
  guestId: uuid('guest_id').references(() => guests.id).notNull(),
  contentBlockId: uuid('content_block_id').references(() => contentBlocks.id),
  showName: varchar('show_name', { length: 255 }).notNull(),
  showDate: timestamp('show_date').notNull(),
  rating: varchar('rating', { length: 20 }),
  ratedById: uuid('rated_by_id').references(() => users.id),
  notes: text('notes'),
  thankYouStatus: varchar('thank_you_status', { length: 20 }).notNull().default('pending'),
  thankYouSentById: uuid('thank_you_sent_by_id').references(() => users.id),
  thankYouSentAt: timestamp('thank_you_sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── 7. Interactions ────────────────────────────────────────────────────────────

export const interactions = pgTable('interactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  guestId: uuid('guest_id').references(() => guests.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  type: varchar('type', { length: 30 }).notNull(),
  channel: varchar('channel', { length: 20 }),
  fromAccount: varchar('from_account', { length: 255 }),
  direction: varchar('direction', { length: 10 }).notNull().default('outbound'),
  messagePreview: text('message_preview'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── 8. Premium Contacts ────────────────────────────────────────────────────────

export const premiumContacts = pgTable('premium_contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  guestId: uuid('guest_id').references(() => guests.id).notNull(),
  platform: varchar('platform', { length: 20 }).notNull(),
  handle: varchar('handle', { length: 255 }).notNull(),
  followerCount: integer('follower_count'),
  verifiedAt: timestamp('verified_at'),
});

// ─── 9. Notifications ───────────────────────────────────────────────────────────

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  read: boolean('read').notNull().default(false),
  type: varchar('type', { length: 30 }).notNull(),
  relatedId: text('related_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── 10. DM Templates ──────────────────────────────────────────────────────────

export const dmTemplates = pgTable('dm_templates', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  category: varchar('category', { length: 20 }).notNull().default('custom'),
  content: text('content').notNull(),
  createdById: uuid('created_by_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
