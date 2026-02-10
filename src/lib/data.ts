// ─── In-Memory Data Store for Wolf Content CRM ─────────────────────────────
// Replaces a real database connection during prototyping.
// All data lives in module-level arrays; CRUD helpers mutate them in place.

import type {
  User,
  Show,
  Guest,
  ContentBlock,
  Invite,
  Appearance,
  Interaction,
  Notification,
  DmTemplate,
} from "@/db/schema";

// ─── Helpers ────────────────────────────────────────────────────────────────

function uid(): string {
  return crypto.randomUUID();
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dateStr(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split("T")[0];
}

function timeOn(dayOffset: number, hours: number, minutes: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function addMinutes(d: Date, mins: number): Date {
  return new Date(d.getTime() + mins * 60_000);
}

const PASSWORD_HASH =
  "$2a$10$XQxBj3QgKsHXHMjMk0GR0eY5lXjK6Zx0vN5aY3c7Q9z0RjKYMhC6i";

// ─── Stable IDs (referenced across tables) ──────────────────────────────────

// Users
const USER_TROY = uid();
const USER_EVAN = uid();
const USER_GAV = uid();
const USER_CHELSEA = uid();
const USER_CHARLES = uid();
const USER_AVA = uid();

// Shows
const SHOW_DAILY = uid();
const SHOW_BITCOIN = uid();
const SHOW_TRADING = uid();
const SHOW_INTERVIEWS = uid();
const SHOW_AFTER_HOURS = uid();

// Guest IDs (40 total)
const G_IDS = Array.from({ length: 40 }, () => uid());

// Content-block IDs (30 total)
const CB_IDS = Array.from({ length: 30 }, () => uid());

// ─── 1. Users ───────────────────────────────────────────────────────────────

export const usersData: User[] = [
  {
    id: USER_TROY,
    name: "Troy",
    email: "troy@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "admin",
    xHandle: "@troylend",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(1),
  },
  {
    id: USER_EVAN,
    name: "Evan",
    email: "evan@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "creator",
    xHandle: "@WolfFinancial",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(3),
  },
  {
    id: USER_GAV,
    name: "Gav",
    email: "gav@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "creator",
    xHandle: "@GavBlaxberg",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(2),
  },
  {
    id: USER_CHELSEA,
    name: "Chelsea",
    email: "chelsea@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "ops",
    xHandle: "@ChelseaWolf",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(150),
    updatedAt: daysAgo(1),
  },
  {
    id: USER_CHARLES,
    name: "Charles",
    email: "charles@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "admin",
    xHandle: "@CharlesWolf",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(5),
  },
  {
    id: USER_AVA,
    name: "Ava",
    email: "ava@wolfcrm.io",
    passwordHash: PASSWORD_HASH,
    role: "creator",
    xHandle: "@AvaWolf",
    xOauthToken: null,
    xOauthSecret: null,
    avatarUrl: null,
    createdAt: daysAgo(120),
    updatedAt: daysAgo(1),
  },
];

// ─── 2. Shows ───────────────────────────────────────────────────────────────

export const showsData: Show[] = [
  {
    id: SHOW_DAILY,
    name: "Wolf Financial Daily Space",
    color: "#0E61FC",
    format: "spaces",
    defaultHostIds: [USER_EVAN, USER_TROY],
    defaultDayOfWeek: "Mon-Fri",
    defaultTime: "11:00",
    defaultDurationMinutes: 90,
    guestSlots: 3,
    active: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(10),
  },
  {
    id: SHOW_BITCOIN,
    name: "Wolf Bitcoin Weekly",
    color: "#f97316",
    format: "spaces",
    defaultHostIds: [USER_GAV],
    defaultDayOfWeek: "Tuesday",
    defaultTime: "14:00",
    defaultDurationMinutes: 60,
    guestSlots: 2,
    active: true,
    createdAt: daysAgo(150),
    updatedAt: daysAgo(8),
  },
  {
    id: SHOW_TRADING,
    name: "Wolf Trading Live",
    color: "#22c55e",
    format: "livestream",
    defaultHostIds: [USER_EVAN, USER_GAV],
    defaultDayOfWeek: "Wednesday",
    defaultTime: "19:00",
    defaultDurationMinutes: 120,
    guestSlots: 4,
    active: true,
    createdAt: daysAgo(120),
    updatedAt: daysAgo(5),
  },
  {
    id: SHOW_INTERVIEWS,
    name: "Wolf Interviews",
    color: "#a855f7",
    format: "recording",
    defaultHostIds: [USER_TROY],
    defaultDayOfWeek: "Thursday",
    defaultTime: "15:00",
    defaultDurationMinutes: 45,
    guestSlots: 1,
    active: true,
    createdAt: daysAgo(90),
    updatedAt: daysAgo(12),
  },
  {
    id: SHOW_AFTER_HOURS,
    name: "Wolf After Hours",
    color: "#ef4444",
    format: "spaces",
    defaultHostIds: [USER_EVAN, USER_AVA],
    defaultDayOfWeek: "Friday",
    defaultTime: "21:00",
    defaultDurationMinutes: 60,
    guestSlots: 3,
    active: true,
    createdAt: daysAgo(60),
    updatedAt: daysAgo(3),
  },
];

// ─── 3. Guests (40) ────────────────────────────────────────────────────────

export const guestsData: Guest[] = [
  // ── Advocates (5): quality 8-10, 10+ appearances ──
  {
    id: G_IDS[0],
    xHandle: "@CryptoCapoTA",
    name: "Marco Alvarez",
    email: "marco@cryptotechnicals.com",
    phone: "+1-555-0101",
    bio: "Head of technical analysis at CryptoCapo Research. 12 years in traditional markets before going full crypto.",
    profileImageUrl: null,
    followerCount: 320000,
    categoryTags: ["trading", "technical_analysis", "bitcoin"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Wednesday", "Friday"],
    availabilityNotes: "Prefers mornings EST",
    frequency: "weekly",
    lifecycleStage: "advocate",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 9.5,
    responseRate: 0.95,
    totalAppearances: 24,
    lastAppearanceDate: daysAgo(3),
    lastContactedDate: daysAgo(1),
    dmsOpen: true,
    notes: "Top-tier guest. Always brings charts and data. Audience loves him.",
    createdAt: daysAgo(160),
    updatedAt: daysAgo(1),
  },
  {
    id: G_IDS[1],
    xHandle: "@BitcoinMacroGirl",
    name: "Sarah Chen",
    email: "sarah@macrolens.io",
    phone: "+1-555-0102",
    bio: "Macro strategist covering the intersection of traditional finance and crypto. Ex-Goldman.",
    profileImageUrl: null,
    followerCount: 185000,
    categoryTags: ["macro", "bitcoin", "trading"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Thursday"],
    availabilityNotes: "Available after 1pm EST",
    frequency: "biweekly",
    lifecycleStage: "advocate",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 9.2,
    responseRate: 0.88,
    totalAppearances: 18,
    lastAppearanceDate: daysAgo(5),
    lastContactedDate: daysAgo(2),
    dmsOpen: true,
    notes: "Phenomenal macro breakdowns. Connects crypto to TradFi audience.",
    createdAt: daysAgo(140),
    updatedAt: daysAgo(2),
  },
  {
    id: G_IDS[2],
    xHandle: "@DeFiDegen_Alpha",
    name: "Jake Thompson",
    email: "jake@defialpha.xyz",
    phone: null,
    bio: "Full-time DeFi researcher and yield strategist. Building tools for on-chain analytics.",
    profileImageUrl: null,
    followerCount: 95000,
    categoryTags: ["defi", "on_chain", "ethereum"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    availabilityNotes: "Very flexible schedule",
    frequency: "weekly",
    lifecycleStage: "advocate",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 8.8,
    responseRate: 0.92,
    totalAppearances: 15,
    lastAppearanceDate: daysAgo(2),
    lastContactedDate: daysAgo(1),
    dmsOpen: true,
    notes: "Best DeFi guest we have. Always prepared with alpha.",
    createdAt: daysAgo(130),
    updatedAt: daysAgo(1),
  },
  {
    id: G_IDS[3],
    xHandle: "@OnChainWizard",
    name: "Dimitri Petrov",
    email: "dimitri@glassnode.com",
    phone: "+1-555-0104",
    bio: "Lead on-chain analyst at Glassnode. Deep dives into Bitcoin metrics and whale movements.",
    profileImageUrl: null,
    followerCount: 245000,
    categoryTags: ["on_chain", "bitcoin", "mining"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Wednesday", "Thursday"],
    availabilityNotes: "Berlin timezone, prefers afternoons CET",
    frequency: "biweekly",
    lifecycleStage: "advocate",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 9.0,
    responseRate: 0.85,
    totalAppearances: 12,
    lastAppearanceDate: daysAgo(7),
    lastContactedDate: daysAgo(4),
    dmsOpen: true,
    notes: "Provides exclusive Glassnode data for shows. Incredible retention driver.",
    createdAt: daysAgo(120),
    updatedAt: daysAgo(4),
  },
  {
    id: G_IDS[4],
    xHandle: "@VCryptoVentures",
    name: "Priya Sharma",
    email: "priya@cryptoventures.vc",
    phone: "+1-555-0105",
    bio: "Partner at Crypto Ventures. Investing in Web3 infrastructure and DeFi protocols since 2018.",
    profileImageUrl: null,
    followerCount: 150000,
    categoryTags: ["venture_capital", "defi", "ethereum"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: ["Wednesday", "Thursday"],
    availabilityNotes: "Strict 45 min max for recordings",
    frequency: "monthly",
    lifecycleStage: "advocate",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 8.5,
    responseRate: 0.8,
    totalAppearances: 11,
    lastAppearanceDate: daysAgo(14),
    lastContactedDate: daysAgo(7),
    dmsOpen: true,
    notes: "Big name pull. Drops alpha on upcoming investments.",
    createdAt: daysAgo(110),
    updatedAt: daysAgo(7),
  },

  // ── Retained (8): quality 7-9, 5-10 appearances ──
  {
    id: G_IDS[5],
    xHandle: "@ETHMaxiMike",
    name: "Michael Reeves",
    email: "mike@ethresearch.org",
    phone: null,
    bio: "Ethereum core contributor and researcher. Writing about EIPs and protocol upgrades.",
    profileImageUrl: null,
    followerCount: 78000,
    categoryTags: ["ethereum", "defi", "technical_analysis"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Wednesday"],
    availabilityNotes: null,
    frequency: "biweekly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 8.2,
    responseRate: 0.75,
    totalAppearances: 9,
    lastAppearanceDate: daysAgo(10),
    lastContactedDate: daysAgo(5),
    dmsOpen: true,
    notes: "Deep Ethereum knowledge. Audience asks great follow-ups.",
    createdAt: daysAgo(100),
    updatedAt: daysAgo(5),
  },
  {
    id: G_IDS[6],
    xHandle: "@HashrateMaven",
    name: "Katie Nguyen",
    email: "katie@miningweekly.com",
    phone: "+1-555-0107",
    bio: "Mining industry journalist covering hashrate trends, mining stocks, and energy policy.",
    profileImageUrl: null,
    followerCount: 62000,
    categoryTags: ["mining", "bitcoin", "regulation"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Thursday", "Friday"],
    availabilityNotes: "No availability before noon",
    frequency: "biweekly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 7.8,
    responseRate: 0.82,
    totalAppearances: 8,
    lastAppearanceDate: daysAgo(12),
    lastContactedDate: daysAgo(6),
    dmsOpen: true,
    notes: "Great mining insights. Has access to mining CEO interviews.",
    createdAt: daysAgo(95),
    updatedAt: daysAgo(6),
  },
  {
    id: G_IDS[7],
    xHandle: "@NFTCollectorAlex",
    name: "Alex Rivera",
    email: "alex@nftculture.io",
    phone: null,
    bio: "NFT collector and cultural commentator. Covers the intersection of art, tech, and digital ownership.",
    profileImageUrl: null,
    followerCount: 110000,
    categoryTags: ["nfts", "ethereum", "venture_capital"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Tuesday", "Friday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "drippy",
    qualityScore: 7.5,
    responseRate: 0.7,
    totalAppearances: 7,
    lastAppearanceDate: daysAgo(18),
    lastContactedDate: daysAgo(8),
    dmsOpen: true,
    notes: "Engages well with audience on NFT topics. Polarizing but drives engagement.",
    createdAt: daysAgo(88),
    updatedAt: daysAgo(8),
  },
  {
    id: G_IDS[8],
    xHandle: "@RegulationWatch",
    name: "Daniel Foster",
    email: "daniel@cryptolaw.co",
    phone: "+1-555-0109",
    bio: "Crypto regulatory attorney. Tracks SEC, CFTC, and global regulatory developments.",
    profileImageUrl: null,
    followerCount: 55000,
    categoryTags: ["regulation", "macro", "bitcoin"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: ["Wednesday", "Thursday"],
    availabilityNotes: "Calendar is tight; book 1 week ahead",
    frequency: "monthly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 8.5,
    responseRate: 0.65,
    totalAppearances: 6,
    lastAppearanceDate: daysAgo(20),
    lastContactedDate: daysAgo(10),
    dmsOpen: true,
    notes: "Essential for regulatory news days. Very professional.",
    createdAt: daysAgo(80),
    updatedAt: daysAgo(10),
  },
  {
    id: G_IDS[9],
    xHandle: "@TraderJoeCrypto",
    name: "Joe Martinez",
    email: "joe@traderjoe.live",
    phone: null,
    bio: "Full-time crypto day trader. 50k+ live trading community on YouTube.",
    profileImageUrl: null,
    followerCount: 430000,
    categoryTags: ["trading", "technical_analysis", "bitcoin"],
    contentTypeFit: ["livestream", "spaces"],
    availabilityDays: ["Monday", "Wednesday", "Friday"],
    availabilityNotes: "Only after market close",
    frequency: "biweekly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 7.9,
    responseRate: 0.6,
    totalAppearances: 7,
    lastAppearanceDate: daysAgo(9),
    lastContactedDate: daysAgo(3),
    dmsOpen: true,
    notes: "Huge audience overlap. Great for cross-promotion.",
    createdAt: daysAgo(75),
    updatedAt: daysAgo(3),
  },
  {
    id: G_IDS[10],
    xHandle: "@AltcoinAlice",
    name: "Alice Park",
    email: "alice@altseason.io",
    phone: "+1-555-0111",
    bio: "Altcoin analyst and newsletter writer. Tracks small-cap gems and emerging L1/L2 ecosystems.",
    profileImageUrl: null,
    followerCount: 72000,
    categoryTags: ["trading", "ethereum", "defi"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Tuesday", "Wednesday", "Thursday"],
    availabilityNotes: null,
    frequency: "biweekly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "drippy",
    qualityScore: 7.2,
    responseRate: 0.78,
    totalAppearances: 6,
    lastAppearanceDate: daysAgo(15),
    lastContactedDate: daysAgo(7),
    dmsOpen: true,
    notes: "Strong altcoin picks. Audience retention goes up on her segments.",
    createdAt: daysAgo(70),
    updatedAt: daysAgo(7),
  },
  {
    id: G_IDS[11],
    xHandle: "@WhaleWatchBrian",
    name: "Brian Kowalski",
    email: "brian@whalechart.io",
    phone: null,
    bio: "On-chain whale watcher. Tracks big wallet movements and exchange flows.",
    profileImageUrl: null,
    followerCount: 48000,
    categoryTags: ["on_chain", "bitcoin", "trading"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    availabilityNotes: "Very flexible",
    frequency: "weekly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 7.6,
    responseRate: 0.88,
    totalAppearances: 5,
    lastAppearanceDate: daysAgo(8),
    lastContactedDate: daysAgo(2),
    dmsOpen: true,
    notes: "Always has fresh whale data. Quick to respond to invites.",
    createdAt: daysAgo(65),
    updatedAt: daysAgo(2),
  },
  {
    id: G_IDS[12],
    xHandle: "@CryptoNewsNina",
    name: "Nina Volkov",
    email: "nina@decryptmedia.com",
    phone: "+1-555-0113",
    bio: "Senior reporter at Decrypt. Covers breaking crypto news, exchange drama, and industry gossip.",
    profileImageUrl: null,
    followerCount: 89000,
    categoryTags: ["media", "regulation", "bitcoin"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Monday", "Wednesday", "Friday"],
    availabilityNotes: "Needs editorial approval for recordings",
    frequency: "monthly",
    lifecycleStage: "retained",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 8.0,
    responseRate: 0.72,
    totalAppearances: 5,
    lastAppearanceDate: daysAgo(22),
    lastContactedDate: daysAgo(9),
    dmsOpen: true,
    notes: "Breaks news on shows. Great for live reaction segments.",
    createdAt: daysAgo(60),
    updatedAt: daysAgo(9),
  },

  // ── Appeared (10): quality 5-8, 1-4 appearances ──
  {
    id: G_IDS[13],
    xHandle: "@SolanaSteve",
    name: "Steve Harrison",
    email: "steve@solanafm.com",
    phone: null,
    bio: "Solana ecosystem builder. Running a validator and building DeFi tools on Solana.",
    profileImageUrl: null,
    followerCount: 34000,
    categoryTags: ["defi", "trading", "technical_analysis"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Wednesday", "Thursday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 7.0,
    responseRate: 0.6,
    totalAppearances: 4,
    lastAppearanceDate: daysAgo(25),
    lastContactedDate: daysAgo(14),
    dmsOpen: true,
    notes: "Solid Solana perspective but sometimes too shilly.",
    createdAt: daysAgo(55),
    updatedAt: daysAgo(14),
  },
  {
    id: G_IDS[14],
    xHandle: "@MacroMikeTrader",
    name: "Mike Donovan",
    email: "mike.d@macrotrades.net",
    phone: "+1-555-0115",
    bio: "Former hedge fund trader turned crypto macro analyst. Focuses on rates, DXY, and BTC correlations.",
    profileImageUrl: null,
    followerCount: 165000,
    categoryTags: ["macro", "trading", "bitcoin"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Friday"],
    availabilityNotes: "Only available post-FOMC weeks",
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 7.8,
    responseRate: 0.5,
    totalAppearances: 3,
    lastAppearanceDate: daysAgo(30),
    lastContactedDate: daysAgo(15),
    dmsOpen: true,
    notes: "Excellent macro context. Hard to book but worth it.",
    createdAt: daysAgo(50),
    updatedAt: daysAgo(15),
  },
  {
    id: G_IDS[15],
    xHandle: "@LightningLucy",
    name: "Lucy Fremont",
    email: "lucy@lnbits.org",
    phone: null,
    bio: "Lightning Network developer and educator. Building payment rails for the Bitcoin ecosystem.",
    profileImageUrl: null,
    followerCount: 28000,
    categoryTags: ["bitcoin", "technical_analysis", "mining"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Thursday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "drippy",
    qualityScore: 6.8,
    responseRate: 0.55,
    totalAppearances: 3,
    lastAppearanceDate: daysAgo(35),
    lastContactedDate: daysAgo(20),
    dmsOpen: true,
    notes: "Technical but approachable. Good for Bitcoin-focused episodes.",
    createdAt: daysAgo(48),
    updatedAt: daysAgo(20),
  },
  {
    id: G_IDS[16],
    xHandle: "@InstitutionalInsight",
    name: "Robert Kline",
    email: "robert@fidelitydigital.com",
    phone: "+1-555-0117",
    bio: "Head of digital assets research at a major TradFi institution. Bridges institutional and crypto worlds.",
    profileImageUrl: null,
    followerCount: 42000,
    categoryTags: ["macro", "venture_capital", "regulation"],
    contentTypeFit: ["recording"],
    availabilityDays: ["Thursday"],
    availabilityNotes: "Very limited availability; PR team coordinates",
    frequency: "quarterly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 8.0,
    responseRate: 0.3,
    totalAppearances: 2,
    lastAppearanceDate: daysAgo(45),
    lastContactedDate: daysAgo(30),
    dmsOpen: false,
    notes: "High-profile guest. Needs to go through comms team. Worth the effort.",
    createdAt: daysAgo(45),
    updatedAt: daysAgo(30),
  },
  {
    id: G_IDS[17],
    xHandle: "@YieldFarmYogi",
    name: "Yogi Patel",
    email: "yogi@yieldfarm.guru",
    phone: null,
    bio: "DeFi yield optimizer and risk analyst. Runs a premium Telegram group with 8k members.",
    profileImageUrl: null,
    followerCount: 57000,
    categoryTags: ["defi", "on_chain", "trading"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Wednesday"],
    availabilityNotes: null,
    frequency: "biweekly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 6.5,
    responseRate: 0.65,
    totalAppearances: 2,
    lastAppearanceDate: daysAgo(28),
    lastContactedDate: daysAgo(12),
    dmsOpen: true,
    notes: "Good DeFi content but can be too technical for general audience.",
    createdAt: daysAgo(42),
    updatedAt: daysAgo(12),
  },
  {
    id: G_IDS[18],
    xHandle: "@CryptoTaxGuru",
    name: "Amanda Jacobs",
    email: "amanda@cryptotaxpro.com",
    phone: "+1-555-0119",
    bio: "CPA specializing in crypto taxation. Author of 'The Crypto Tax Playbook'.",
    profileImageUrl: null,
    followerCount: 31000,
    categoryTags: ["regulation", "macro", "trading"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: ["Wednesday", "Friday"],
    availabilityNotes: "Tax season (Jan-Apr) is very busy",
    frequency: "quarterly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 7.2,
    responseRate: 0.45,
    totalAppearances: 2,
    lastAppearanceDate: daysAgo(60),
    lastContactedDate: daysAgo(25),
    dmsOpen: true,
    notes: "Seasonal guest. Peak value during tax season and regulatory updates.",
    createdAt: daysAgo(90),
    updatedAt: daysAgo(25),
  },
  {
    id: G_IDS[19],
    xHandle: "@BearMarketBob",
    name: "Bob Hendricks",
    email: "bob@contrarian.capital",
    phone: null,
    bio: "Contrarian crypto analyst. Known for calling tops and providing bearish counterpoints.",
    profileImageUrl: null,
    followerCount: 120000,
    categoryTags: ["trading", "macro", "technical_analysis"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 5.8,
    responseRate: 0.7,
    totalAppearances: 1,
    lastAppearanceDate: daysAgo(40),
    lastContactedDate: daysAgo(18),
    dmsOpen: true,
    notes: "Polarizing but drives engagement. Use sparingly for bear vs bull debates.",
    createdAt: daysAgo(40),
    updatedAt: daysAgo(18),
  },
  {
    id: G_IDS[20],
    xHandle: "@AirdropHunterEm",
    name: "Emily Zhang",
    email: "emily@airdrophunter.xyz",
    phone: null,
    bio: "Airdrop farmer and L2 researcher. Documents strategies for free token distributions.",
    profileImageUrl: null,
    followerCount: 88000,
    categoryTags: ["defi", "ethereum", "on_chain"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Tuesday", "Thursday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "drippy",
    qualityScore: 6.2,
    responseRate: 0.58,
    totalAppearances: 1,
    lastAppearanceDate: daysAgo(35),
    lastContactedDate: daysAgo(20),
    dmsOpen: true,
    notes: "Fun guest for casual shows. Audience loves airdrop content.",
    createdAt: daysAgo(38),
    updatedAt: daysAgo(20),
  },
  {
    id: G_IDS[21],
    xHandle: "@BitcoinBibleBen",
    name: "Ben Lawson",
    email: "ben@btcbible.com",
    phone: "+1-555-0122",
    bio: "Bitcoin maximalist author and podcaster. 'The Bitcoin Bible' has 100k downloads per episode.",
    profileImageUrl: null,
    followerCount: 500000,
    categoryTags: ["bitcoin", "macro", "mining"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: ["Friday"],
    availabilityNotes: "Books 2+ weeks ahead, managed by assistant",
    frequency: "quarterly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 7.5,
    responseRate: 0.25,
    totalAppearances: 1,
    lastAppearanceDate: daysAgo(50),
    lastContactedDate: daysAgo(30),
    dmsOpen: false,
    notes: "Huge get. Hard to book. Worth the chase for milestone episodes.",
    createdAt: daysAgo(55),
    updatedAt: daysAgo(30),
  },
  {
    id: G_IDS[22],
    xHandle: "@CryptoCarla",
    name: "Carla Mendes",
    email: "carla@blockworksresearch.com",
    phone: null,
    bio: "Research analyst at Blockworks covering DeFi protocols and governance.",
    profileImageUrl: null,
    followerCount: 41000,
    categoryTags: ["defi", "ethereum", "regulation"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Monday", "Wednesday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "appeared",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 6.0,
    responseRate: 0.5,
    totalAppearances: 1,
    lastAppearanceDate: daysAgo(42),
    lastContactedDate: daysAgo(22),
    dmsOpen: true,
    notes: "Solid researcher. Good for governance and protocol deep dives.",
    createdAt: daysAgo(44),
    updatedAt: daysAgo(22),
  },

  // ── Responded (7): quality 5-7, 0 appearances ──
  {
    id: G_IDS[23],
    xHandle: "@MevMaximizer",
    name: "Tom Briggs",
    email: "tom@flashbots.net",
    phone: null,
    bio: "MEV researcher at Flashbots. Studies block building and transaction ordering.",
    profileImageUrl: null,
    followerCount: 22000,
    categoryTags: ["ethereum", "on_chain", "technical_analysis"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Wednesday", "Thursday"],
    availabilityNotes: "Open to first appearance",
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 6.5,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(5),
    dmsOpen: true,
    notes: "Interested but scheduling hasn't worked out yet.",
    createdAt: daysAgo(30),
    updatedAt: daysAgo(5),
  },
  {
    id: G_IDS[24],
    xHandle: "@StablecoinSally",
    name: "Sally Worthington",
    email: "sally@circlepay.com",
    phone: "+1-555-0125",
    bio: "Stablecoin policy expert. Formerly at Circle, now consulting on CBDC frameworks.",
    profileImageUrl: null,
    followerCount: 18000,
    categoryTags: ["regulation", "macro", "defi"],
    contentTypeFit: ["recording"],
    availabilityDays: ["Tuesday"],
    availabilityNotes: "Prefers pre-recorded interviews",
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 7.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(8),
    dmsOpen: true,
    notes: "Met at Consensus. Expressed interest in Wolf Interviews.",
    createdAt: daysAgo(25),
    updatedAt: daysAgo(8),
  },
  {
    id: G_IDS[25],
    xHandle: "@GamingGuildGary",
    name: "Gary Leung",
    email: "gary@web3gaming.gg",
    phone: null,
    bio: "Web3 gaming analyst. Covers GameFi tokens and virtual economies.",
    profileImageUrl: null,
    followerCount: 45000,
    categoryTags: ["nfts", "defi", "ethereum"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Friday"],
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "drippy",
    qualityScore: 5.5,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(6),
    dmsOpen: true,
    notes: "Replied positively, waiting to schedule first appearance.",
    createdAt: daysAgo(20),
    updatedAt: daysAgo(6),
  },
  {
    id: G_IDS[26],
    xHandle: "@PrivacyCoinPete",
    name: "Pete Nolan",
    email: "pete@moneromaxi.org",
    phone: null,
    bio: "Privacy-focused crypto advocate. Covers Monero, Zcash, and privacy tech.",
    profileImageUrl: null,
    followerCount: 15000,
    categoryTags: ["bitcoin", "regulation", "mining"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Wednesday"],
    availabilityNotes: "Prefers anonymous appearances (voice only)",
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 5.2,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(10),
    dmsOpen: true,
    notes: "Niche audience but passionate. Good for privacy segments.",
    createdAt: daysAgo(18),
    updatedAt: daysAgo(10),
  },
  {
    id: G_IDS[27],
    xHandle: "@L2LayerLisa",
    name: "Lisa Nakamura",
    email: "lisa@l2beat.info",
    phone: "+1-555-0128",
    bio: "Layer 2 scaling researcher at L2Beat. Tracks rollups, bridges, and TVL data.",
    profileImageUrl: null,
    followerCount: 33000,
    categoryTags: ["ethereum", "defi", "on_chain"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Thursday"],
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 6.8,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(4),
    dmsOpen: true,
    notes: "Referred by Jake (DeFiDegen). Scheduling first appearance.",
    createdAt: daysAgo(15),
    updatedAt: daysAgo(4),
  },
  {
    id: G_IDS[28],
    xHandle: "@DexAggDave",
    name: "Dave Horowitz",
    email: "dave@1inch.io",
    phone: null,
    bio: "DEX aggregation specialist. Works on routing optimization and trade execution.",
    profileImageUrl: null,
    followerCount: 19000,
    categoryTags: ["defi", "on_chain", "trading"],
    contentTypeFit: ["spaces"],
    availabilityDays: ["Monday", "Wednesday", "Friday"],
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 5.8,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(7),
    dmsOpen: true,
    notes: "Responded to cold DM. Interested in DeFi-focused episodes.",
    createdAt: daysAgo(14),
    updatedAt: daysAgo(7),
  },
  {
    id: G_IDS[29],
    xHandle: "@TokenomicsTodd",
    name: "Todd Fischer",
    email: "todd@tokenomics.design",
    phone: "+1-555-0130",
    bio: "Tokenomics consultant. Designs token models for DeFi protocols and DAOs.",
    profileImageUrl: null,
    followerCount: 27000,
    categoryTags: ["defi", "venture_capital", "ethereum"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: ["Thursday", "Friday"],
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "responded",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 6.2,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(9),
    dmsOpen: true,
    notes: "Good fit for deep-dive tokenomics discussions.",
    createdAt: daysAgo(16),
    updatedAt: daysAgo(9),
  },

  // ── Contacted (5): quality unknown ──
  {
    id: G_IDS[30],
    xHandle: "@VentureVibes",
    name: "Rachel Adams",
    email: null,
    phone: null,
    bio: "VC partner at a16z crypto. Prolific tweeter about crypto market structure.",
    profileImageUrl: null,
    followerCount: 280000,
    categoryTags: ["venture_capital", "macro", "regulation"],
    contentTypeFit: ["recording"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "contacted",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(3),
    dmsOpen: false,
    notes: "Cold DM sent. No response yet. High-value target.",
    createdAt: daysAgo(10),
    updatedAt: daysAgo(3),
  },
  {
    id: G_IDS[31],
    xHandle: "@OrderFlowOscar",
    name: "Oscar Whitfield",
    email: null,
    phone: null,
    bio: "Order flow analyst. Tracks perpetual futures, funding rates, and liquidation cascades.",
    profileImageUrl: null,
    followerCount: 67000,
    categoryTags: ["trading", "technical_analysis", "on_chain"],
    contentTypeFit: ["livestream", "spaces"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "contacted",
    pauseUntil: null,
    pauseReason: null,
    source: "dm",
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(5),
    dmsOpen: true,
    notes: "Sent invite DM. Awaiting response.",
    createdAt: daysAgo(8),
    updatedAt: daysAgo(5),
  },
  {
    id: G_IDS[32],
    xHandle: "@CryptoCounsel",
    name: "Maria Gonzalez",
    email: "maria@cryptolegal.co",
    phone: null,
    bio: "Crypto attorney specializing in DAO legal wrappers and DeFi compliance.",
    profileImageUrl: null,
    followerCount: 12000,
    categoryTags: ["regulation", "defi", "venture_capital"],
    contentTypeFit: ["recording"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "contacted",
    pauseUntil: null,
    pauseReason: null,
    source: "conference",
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(6),
    dmsOpen: true,
    notes: "Exchanged cards at ETH Denver. Sent follow-up DM.",
    createdAt: daysAgo(7),
    updatedAt: daysAgo(6),
  },
  {
    id: G_IDS[33],
    xHandle: "@QuantQuan",
    name: "Quan Li",
    email: null,
    phone: null,
    bio: "Quantitative crypto trader. Builds systematic strategies across CEX and DEX venues.",
    profileImageUrl: null,
    followerCount: 38000,
    categoryTags: ["trading", "technical_analysis", "defi"],
    contentTypeFit: ["livestream", "spaces"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "contacted",
    pauseUntil: null,
    pauseReason: null,
    source: "qr_code",
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(4),
    dmsOpen: true,
    notes: "Scanned QR at Miami Bitcoin conference booth.",
    createdAt: daysAgo(5),
    updatedAt: daysAgo(4),
  },
  {
    id: G_IDS[34],
    xHandle: "@InstitutionalIvy",
    name: "Ivy Chen",
    email: null,
    phone: null,
    bio: "Institutional sales at Coinbase. Tracks ETF flows and institutional adoption metrics.",
    profileImageUrl: null,
    followerCount: 500,
    categoryTags: ["macro", "bitcoin", "regulation"],
    contentTypeFit: ["recording"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "contacted",
    pauseUntil: null,
    pauseReason: null,
    source: "referral",
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: daysAgo(2),
    dmsOpen: false,
    notes: "Referred by Daniel (RegulationWatch). Sent intro DM.",
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
  },

  // ── Prospects (3) ──
  {
    id: G_IDS[35],
    xHandle: "@AIxCryptoNate",
    name: "Nate Russo",
    email: null,
    phone: null,
    bio: "Researches AI x Crypto intersection. Covers Bittensor, Render, and decentralized compute.",
    profileImageUrl: null,
    followerCount: 92000,
    categoryTags: ["trading", "ethereum", "venture_capital"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "prospect",
    pauseUntil: null,
    pauseReason: null,
    source: null,
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: null,
    dmsOpen: true,
    notes: "Spotted on trending spaces. Good AI x crypto angle.",
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: G_IDS[36],
    xHandle: "@BitcoinMinerMax",
    name: "Max Sterling",
    email: null,
    phone: null,
    bio: "CEO of SterlingHash mining operation. 500 PH/s facility in Texas.",
    profileImageUrl: null,
    followerCount: 15000,
    categoryTags: ["mining", "bitcoin", "macro"],
    contentTypeFit: ["recording", "spaces"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "prospect",
    pauseUntil: null,
    pauseReason: null,
    source: null,
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: null,
    dmsOpen: true,
    notes: "Potential mining deep dive guest for Bitcoin Weekly.",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: G_IDS[37],
    xHandle: "@NFTFlipperFran",
    name: "Francesca Moore",
    email: null,
    phone: null,
    bio: "NFT trader and collector. Documents flips and market analysis for top collections.",
    profileImageUrl: null,
    followerCount: 53000,
    categoryTags: ["nfts", "trading", "ethereum"],
    contentTypeFit: ["spaces"],
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "prospect",
    pauseUntil: null,
    pauseReason: null,
    source: null,
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: null,
    dmsOpen: true,
    notes: "Could be good for Wolf After Hours NFT segments.",
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },

  // ── Paused (2) ──
  {
    id: G_IDS[38],
    xHandle: "@ControversialChris",
    name: "Chris Burnett",
    email: "chris@burnettcapital.com",
    phone: "+1-555-0139",
    bio: "Outspoken crypto trader. Known for aggressive call-outs and heated debates on X.",
    profileImageUrl: null,
    followerCount: 210000,
    categoryTags: ["trading", "bitcoin", "technical_analysis"],
    contentTypeFit: ["spaces", "livestream"],
    availabilityDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    availabilityNotes: null,
    frequency: "weekly",
    lifecycleStage: "paused",
    pauseUntil: daysFromNow(30),
    pauseReason: "Made controversial statements on last appearance that sparked backlash. Cooling off period.",
    source: "dm",
    qualityScore: 4.5,
    responseRate: 0.9,
    totalAppearances: 6,
    lastAppearanceDate: daysAgo(15),
    lastContactedDate: daysAgo(15),
    dmsOpen: true,
    notes: "PAUSED: Review before re-engaging. Community feedback was mixed to negative.",
    createdAt: daysAgo(100),
    updatedAt: daysAgo(15),
  },
  {
    id: G_IDS[39],
    xHandle: "@ScamAlertSam",
    name: "Sam Dockery",
    email: "sam@cryptosleuth.io",
    phone: null,
    bio: "On-chain detective and scam investigator. Exposes rug pulls and Ponzi schemes.",
    profileImageUrl: null,
    followerCount: 175000,
    categoryTags: ["on_chain", "regulation", "media"],
    contentTypeFit: ["spaces", "recording"],
    availabilityDays: ["Tuesday", "Thursday"],
    availabilityNotes: null,
    frequency: "monthly",
    lifecycleStage: "paused",
    pauseUntil: daysFromNow(14),
    pauseReason: "Involved in ongoing legal dispute. Waiting for resolution before rebooking.",
    source: "conference",
    qualityScore: 7.0,
    responseRate: 0.75,
    totalAppearances: 4,
    lastAppearanceDate: daysAgo(30),
    lastContactedDate: daysAgo(30),
    dmsOpen: true,
    notes: "PAUSED: Legal situation. Great guest normally. Re-evaluate in 2 weeks.",
    createdAt: daysAgo(85),
    updatedAt: daysAgo(30),
  },
];

// ─── 4. Content Blocks (30 across 3 weeks) ─────────────────────────────────

// Helper: figure out which day-of-week an offset lands on (0=Sun..6=Sat)
function dayOfWeek(offset: number): number {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.getDay();
}

// Build content blocks dynamically so dates are always relative to "today"
function buildContentBlocks(): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  let idx = 0;

  // ── Past week: 12 blocks (completed / published) ──
  const pastOffsets = [-7, -6, -5, -5, -4, -4, -3, -3, -2, -2, -1, -1];
  const pastShows = [
    SHOW_DAILY, SHOW_BITCOIN, SHOW_DAILY, SHOW_TRADING, SHOW_DAILY, SHOW_INTERVIEWS,
    SHOW_DAILY, SHOW_AFTER_HOURS, SHOW_DAILY, SHOW_BITCOIN, SHOW_DAILY, SHOW_TRADING,
  ];
  const pastTitles = [
    "Monday Market Open Recap",
    "Bitcoin ETF Flows Deep Dive",
    "Fed Decision Reaction Live",
    "Altcoin Rotation Strategies",
    "Morning TA & Trade Setups",
    "Interview: DeFi Governance",
    "Weekly On-Chain Review",
    "Friday Night Degen Hour",
    "Whale Moves & Exchange Flows",
    "Bitcoin Mining Difficulty Update",
    "Pre-Weekend Market Outlook",
    "Live Trading: Breakout Plays",
  ];

  for (let i = 0; i < 12; i++) {
    const offset = pastOffsets[i];
    const showId = pastShows[i];
    const show = showsData.find((s) => s.id === showId)!;
    const [h, m] = (show.defaultTime ?? "11:00").split(":").map(Number);
    const start = timeOn(offset, h, m);
    const end = addMinutes(start, show.defaultDurationMinutes ?? 60);

    blocks.push({
      id: CB_IDS[idx],
      showId,
      title: pastTitles[i],
      date: dateStr(offset),
      timeStart: start,
      timeEnd: end,
      hostIds: show.defaultHostIds,
      guestSlotsTotal: show.guestSlots,
      status: i % 3 === 0 ? "published" : "completed",
      notes: null,
      createdAt: daysAgo(-offset + 5),
      updatedAt: daysAgo(-offset),
    });
    idx++;
  }

  // ── This week: 10 blocks (scheduled / partially_filled / needs_guests / live) ──
  const currentOffsets = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3];
  const currentShows = [
    SHOW_DAILY, SHOW_BITCOIN, SHOW_DAILY, SHOW_TRADING, SHOW_DAILY, SHOW_INTERVIEWS,
    SHOW_DAILY, SHOW_AFTER_HOURS, SHOW_TRADING, SHOW_BITCOIN,
  ];
  const currentTitles = [
    "Today's Macro & Crypto Outlook",
    "Bitcoin Dominance Analysis",
    "Tomorrow's Setup: Key Levels",
    "Live Trading: Swing Entries",
    "Mid-Week Market Check",
    "Interview: L2 Scaling Wars",
    "Breaking News Reaction Space",
    "After Hours: Meme Coin Madness",
    "Advanced TA Masterclass",
    "Bitcoin: Halving Cycle Update",
  ];
  const currentStatuses: ContentBlock["status"][] = [
    "live", "scheduled", "scheduled", "partially_filled", "needs_guests",
    "scheduled", "needs_guests", "partially_filled", "needs_guests", "needs_guests",
  ];

  for (let i = 0; i < 10; i++) {
    const offset = currentOffsets[i];
    const showId = currentShows[i];
    const show = showsData.find((s) => s.id === showId)!;
    const [h, m] = (show.defaultTime ?? "11:00").split(":").map(Number);
    const start = timeOn(offset, h, m);
    const end = addMinutes(start, show.defaultDurationMinutes ?? 60);

    blocks.push({
      id: CB_IDS[idx],
      showId,
      title: currentTitles[i],
      date: dateStr(offset),
      timeStart: start,
      timeEnd: end,
      hostIds: show.defaultHostIds,
      guestSlotsTotal: show.guestSlots,
      status: currentStatuses[i],
      notes: i === 0 ? "Currently live! Monitoring chat engagement." : null,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(0),
    });
    idx++;
  }

  // ── Next week: 8 blocks (mostly needs_guests) ──
  const nextOffsets = [5, 5, 6, 6, 7, 7, 8, 9];
  const nextShows = [
    SHOW_DAILY, SHOW_BITCOIN, SHOW_DAILY, SHOW_TRADING, SHOW_DAILY, SHOW_INTERVIEWS,
    SHOW_DAILY, SHOW_AFTER_HOURS,
  ];
  const nextTitles = [
    "Monday Open: Week Ahead Preview",
    "Bitcoin Whale Report",
    "Earnings Impact on Crypto",
    "Live Trading: Momentum Plays",
    "On-Chain Wednesday Deep Dive",
    "Interview: Crypto VC Outlook",
    "Thursday TA & Levels",
    "Friday Night: Week in Review",
  ];
  const nextStatuses: ContentBlock["status"][] = [
    "needs_guests", "needs_guests", "needs_guests", "needs_guests",
    "partially_filled", "needs_guests", "needs_guests", "needs_guests",
  ];

  for (let i = 0; i < 8; i++) {
    const offset = nextOffsets[i];
    const showId = nextShows[i];
    const show = showsData.find((s) => s.id === showId)!;
    const [h, m] = (show.defaultTime ?? "11:00").split(":").map(Number);
    const start = timeOn(offset, h, m);
    const end = addMinutes(start, show.defaultDurationMinutes ?? 60);

    blocks.push({
      id: CB_IDS[idx],
      showId,
      title: nextTitles[i],
      date: dateStr(offset),
      timeStart: start,
      timeEnd: end,
      hostIds: show.defaultHostIds,
      guestSlotsTotal: show.guestSlots,
      status: nextStatuses[i],
      notes: null,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0),
    });
    idx++;
  }

  return blocks;
}

export const contentBlocksData: ContentBlock[] = buildContentBlocks();

// ─── 5. Invites (~30) ───────────────────────────────────────────────────────

function buildInvites(): Invite[] {
  const invites: Invite[] = [];

  // Helper to create an invite
  function inv(
    guestId: string,
    cbIdx: number,
    status: string,
    extras?: Partial<Invite>,
  ): void {
    invites.push({
      id: uid(),
      guestId,
      contentBlockId: CB_IDS[cbIdx],
      invitedByUserId: USER_TROY,
      channel: "dm",
      messageSent: `Hey! Would love to have you on the show.`,
      sentAt: daysAgo(3),
      status,
      followUpCount: 0,
      lastFollowUpAt: null,
      nextFollowUpAt: null,
      declineReason: null,
      notes: null,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(2),
      ...extras,
    });
  }

  // Past blocks — confirmed invites for completed shows (indices 0-11)
  inv(G_IDS[0], 0, "confirmed", { invitedByUserId: USER_EVAN });
  inv(G_IDS[2], 0, "confirmed");
  inv(G_IDS[1], 1, "confirmed", { invitedByUserId: USER_GAV });
  inv(G_IDS[3], 1, "confirmed", { invitedByUserId: USER_GAV });
  inv(G_IDS[9], 2, "confirmed", { invitedByUserId: USER_EVAN });
  inv(G_IDS[5], 3, "confirmed");
  inv(G_IDS[10], 3, "confirmed");
  inv(G_IDS[6], 4, "confirmed", { invitedByUserId: USER_CHELSEA });
  inv(G_IDS[8], 5, "confirmed");
  inv(G_IDS[11], 6, "confirmed");
  inv(G_IDS[7], 7, "confirmed", { invitedByUserId: USER_AVA });
  inv(G_IDS[0], 8, "confirmed");

  // Current week — mix of statuses (indices 12-21)
  inv(G_IDS[0], 12, "confirmed", { sentAt: daysAgo(2) });
  inv(G_IDS[2], 12, "confirmed", { sentAt: daysAgo(2) });
  inv(G_IDS[1], 13, "confirmed", { invitedByUserId: USER_GAV, sentAt: daysAgo(1) });
  inv(G_IDS[9], 14, "sent", { sentAt: daysAgo(1), followUpCount: 1, lastFollowUpAt: daysAgo(0) });
  inv(G_IDS[5], 15, "confirmed", { sentAt: daysAgo(2) });
  inv(G_IDS[14], 15, "sent", { sentAt: daysAgo(1) });
  inv(G_IDS[13], 16, "no_response", { sentAt: daysAgo(3), followUpCount: 2, lastFollowUpAt: daysAgo(1) });
  inv(G_IDS[15], 17, "confirmed", { invitedByUserId: USER_AVA, sentAt: daysAgo(2) });
  inv(G_IDS[7], 19, "confirmed", { sentAt: daysAgo(2) });
  inv(G_IDS[19], 19, "declined", {
    sentAt: daysAgo(3),
    declineReason: "Schedule conflict with another podcast recording",
  });
  inv(G_IDS[10], 20, "sent", { sentAt: daysAgo(1) });

  // Next week — mostly sent and draft (indices 22-29)
  inv(G_IDS[0], 22, "sent", { sentAt: daysAgo(0) });
  inv(G_IDS[3], 23, "sent", { sentAt: daysAgo(0), invitedByUserId: USER_GAV });
  inv(G_IDS[6], 24, "sent", { sentAt: daysAgo(0) });
  inv(G_IDS[11], 24, "no_response", { sentAt: daysAgo(2), followUpCount: 1 });
  inv(G_IDS[4], 26, "confirmed", { sentAt: daysAgo(1) });
  inv(G_IDS[17], 25, "sent", { sentAt: daysAgo(0) });
  inv(G_IDS[12], 27, "sent", { sentAt: daysAgo(0) });
  inv(G_IDS[23], 22, "sent", { sentAt: daysAgo(0) });
  inv(G_IDS[24], 27, "declined", {
    sentAt: daysAgo(1),
    declineReason: "Prefers pre-recorded only",
  });

  return invites;
}

export const invitesData: Invite[] = buildInvites();

// ─── 6. Appearances (~50) ───────────────────────────────────────────────────

function buildAppearances(): Appearance[] {
  const appearances: Appearance[] = [];
  const ratings: Array<string | null> = ["fire", "solid", "solid", "fire", "meh", "solid", "no_rebook", "fire", "solid", "solid"];
  const tagSets = [
    ["great_energy", "came_prepared"],
    ["audience_favorite"],
    ["good_data", "technical"],
    ["brought_alpha", "audience_favorite"],
    ["low_energy"],
    ["solid_content"],
    ["controversial", "audience_split"],
    ["phenomenal", "rebook_asap"],
    ["good_discussion"],
    ["consistent"],
  ];

  // Map past-block guests to appearances
  const pastAppearances: Array<{ guestIdx: number; cbIdx: number }> = [
    // Block 0 (2 guests)
    { guestIdx: 0, cbIdx: 0 }, { guestIdx: 2, cbIdx: 0 },
    // Block 1 (2 guests)
    { guestIdx: 1, cbIdx: 1 }, { guestIdx: 3, cbIdx: 1 },
    // Block 2 (1 guest)
    { guestIdx: 9, cbIdx: 2 },
    // Block 3 (2 guests)
    { guestIdx: 5, cbIdx: 3 }, { guestIdx: 10, cbIdx: 3 },
    // Block 4 (1 guest)
    { guestIdx: 6, cbIdx: 4 },
    // Block 5 (1 guest)
    { guestIdx: 8, cbIdx: 5 },
    // Block 6 (1 guest)
    { guestIdx: 11, cbIdx: 6 },
    // Block 7 (1 guest)
    { guestIdx: 7, cbIdx: 7 },
    // Block 8 (1 guest)
    { guestIdx: 0, cbIdx: 8 },
    // Block 9 (2 guests)
    { guestIdx: 3, cbIdx: 9 }, { guestIdx: 6, cbIdx: 9 },
    // Block 10 (2 guests)
    { guestIdx: 0, cbIdx: 10 }, { guestIdx: 2, cbIdx: 10 },
    // Block 11 (2 guests)
    { guestIdx: 9, cbIdx: 11 }, { guestIdx: 5, cbIdx: 11 },
  ];

  // Add current appearances
  for (let i = 0; i < pastAppearances.length; i++) {
    const { guestIdx, cbIdx } = pastAppearances[i];
    const ratingIdx = i % ratings.length;
    appearances.push({
      id: uid(),
      guestId: G_IDS[guestIdx],
      contentBlockId: CB_IDS[cbIdx],
      quickRating: ratings[ratingIdx],
      tags: tagSets[ratingIdx],
      taggedByUserId: [USER_TROY, USER_EVAN, USER_GAV, USER_CHELSEA][i % 4],
      notes: null,
      createdAt: daysAgo(7 - Math.floor(cbIdx / 2)),
    });
  }

  // Add historical appearances (older shows, before our content block window)
  const historicalGuests = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 9, 9, 10, 11, 12, 38, 38, 39, 39];
  for (let i = 0; i < historicalGuests.length; i++) {
    const gIdx = historicalGuests[i];
    const rIdx = i % ratings.length;
    appearances.push({
      id: uid(),
      guestId: G_IDS[gIdx],
      contentBlockId: null, // historical, no matching content block in our window
      quickRating: ratings[rIdx],
      tags: tagSets[rIdx],
      taggedByUserId: [USER_TROY, USER_EVAN, USER_GAV][i % 3],
      notes: i === 28 ? "Last appearance before pause" : null,
      createdAt: daysAgo(15 + i * 5),
    });
  }

  return appearances;
}

export const appearancesData: Appearance[] = buildAppearances();

// ─── 7. Interactions (~40) ──────────────────────────────────────────────────

function buildInteractions(): Interaction[] {
  const interactions: Interaction[] = [];

  function ix(
    guestIdx: number,
    userId: string,
    type: string,
    content: string,
    daysOffset: number,
    inviteId?: string,
  ): void {
    interactions.push({
      id: uid(),
      guestId: G_IDS[guestIdx],
      userId,
      type,
      content,
      inviteId: inviteId ?? null,
      createdAt: daysAgo(daysOffset),
    });
  }

  // DM outreach
  ix(0, USER_TROY, "dm", "Hey Marco! Got another space on Monday, you in?", 4);
  ix(0, USER_TROY, "invite_response", "Marco confirmed for Monday Daily Space", 3);
  ix(1, USER_GAV, "dm", "Sarah, we'd love to have you back for Bitcoin Weekly", 6);
  ix(1, USER_GAV, "invite_response", "Sarah confirmed for Tuesday", 5);
  ix(2, USER_TROY, "dm", "Jake! DeFi segment this week?", 3);
  ix(2, USER_TROY, "invite_response", "Jake confirmed, sending calendar hold", 2);
  ix(3, USER_GAV, "dm", "Dimitri, have some on-chain metrics to discuss?", 8);
  ix(3, USER_GAV, "invite_response", "Confirmed for Bitcoin Weekly", 7);
  ix(4, USER_TROY, "email", "Sent formal invite to Priya's team for Wolf Interviews", 10);
  ix(4, USER_TROY, "invite_response", "Priya's assistant confirmed Thursday slot", 8);

  // Conference meetups
  ix(1, USER_EVAN, "conference_meetup", "Met Sarah at Bitcoin Nashville. Great conversation about macro outlook.", 60);
  ix(4, USER_TROY, "conference_meetup", "Connected with Priya at Mainnet NYC. Discussed VC segment.", 45);
  ix(8, USER_TROY, "conference_meetup", "Met Daniel at Consensus. He offered to come on for regulatory updates.", 40);
  ix(24, USER_CHELSEA, "conference_meetup", "Spoke with Sally at DC Blockchain Summit about stablecoin regulation.", 25);
  ix(29, USER_TROY, "conference_meetup", "Exchanged cards with Todd at Token2049.", 16);
  ix(32, USER_CHELSEA, "conference_meetup", "Met Maria at ETH Denver. Interested in legal framework discussions.", 7);

  // Invite sent/response flows
  ix(5, USER_TROY, "invite_sent", "Sent DM invite for Wolf Trading Live Wednesday", 5);
  ix(5, USER_TROY, "invite_response", "Michael confirmed, prefers early slot", 4);
  ix(9, USER_EVAN, "invite_sent", "Invited Joe for Daily Space cross-promo", 5);
  ix(9, USER_EVAN, "invite_response", "Joe confirmed, will share to his community", 3);
  ix(13, USER_TROY, "invite_sent", "Sent DM to Steve for Wednesday space", 5);
  ix(13, USER_TROY, "dm", "Following up with Steve - no response yet", 2);
  ix(14, USER_EVAN, "invite_sent", "Invited Mike D for macro segment", 3);
  ix(19, USER_TROY, "invite_sent", "Invited Bob for bear vs bull debate", 5);
  ix(19, USER_TROY, "invite_response", "Bob declined - schedule conflict", 4);
  ix(23, USER_TROY, "dm", "Reached out to Tom about MEV discussion", 5);
  ix(23, USER_TROY, "invite_response", "Tom interested, trying to find date", 4);

  // Cold outreach
  ix(30, USER_TROY, "dm", "Cold DM to Rachel at a16z. Introduced Wolf Financial.", 3);
  ix(31, USER_CHELSEA, "dm", "Sent intro DM to Oscar about order flow segments", 5);
  ix(33, USER_TROY, "dm", "Connected via QR at Miami conference booth", 4);
  ix(34, USER_CHELSEA, "dm", "Sent intro DM to Ivy, referred by Daniel Foster", 2);

  // Email follow-ups
  ix(6, USER_CHELSEA, "email", "Sent scheduling link to Katie for next Bitcoin Weekly", 6);
  ix(8, USER_TROY, "email", "Emailed Daniel about upcoming SEC hearing discussion", 10);
  ix(12, USER_CHELSEA, "email", "Sent Nina the recording release form for editorial approval", 9);
  ix(16, USER_TROY, "email", "Emailed Robert's PR team for Wolf Interviews booking", 30);

  // Pause-related
  ix(38, USER_TROY, "dm", "Chris, we need to take a break from bookings for a bit. Will reach back out.", 15);
  ix(39, USER_TROY, "dm", "Sam, pausing bookings until your legal situation resolves. Stay in touch.", 30);

  // Misc
  ix(7, USER_AVA, "dm", "Alex, we're doing an NFT deep dive Friday - want in?", 8);
  ix(7, USER_AVA, "invite_response", "Alex confirmed for After Hours Friday", 7);
  ix(10, USER_TROY, "dm", "Alice, altseason heating up - perfect timing for a segment", 7);
  ix(11, USER_CHELSEA, "dm", "Brian, need fresh whale data for Wednesday on-chain review", 3);

  return interactions;
}

export const interactionsData: Interaction[] = buildInteractions();

// ─── 8. Notifications (10 for Troy) ─────────────────────────────────────────

export const notificationsData: Notification[] = [
  {
    id: uid(),
    userId: USER_TROY,
    type: "invite_confirmed",
    title: "Guest Confirmed",
    body: "Marco Alvarez confirmed for Today's Macro & Crypto Outlook",
    link: `/content-blocks/${CB_IDS[12]}`,
    read: true,
    createdAt: daysAgo(2),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "invite_confirmed",
    title: "Guest Confirmed",
    body: "Jake Thompson confirmed for Today's Macro & Crypto Outlook",
    link: `/content-blocks/${CB_IDS[12]}`,
    read: true,
    createdAt: daysAgo(2),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "invite_declined",
    title: "Guest Declined",
    body: "Bob Hendricks declined After Hours: Meme Coin Madness - schedule conflict",
    link: `/content-blocks/${CB_IDS[19]}`,
    read: true,
    createdAt: daysAgo(1),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "no_response",
    title: "No Response",
    body: "Steve Harrison hasn't responded to invite for Mid-Week Market Check (2 follow-ups sent)",
    link: `/guests/${G_IDS[13]}`,
    read: true,
    createdAt: daysAgo(1),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "show_needs_guests",
    title: "Show Needs Guests",
    body: "Mid-Week Market Check has 0/3 guest slots filled - 2 days away",
    link: `/content-blocks/${CB_IDS[16]}`,
    read: false,
    createdAt: daysAgo(0),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "show_needs_guests",
    title: "Show Needs Guests",
    body: "Advanced TA Masterclass has 0/4 guest slots filled - 3 days away",
    link: `/content-blocks/${CB_IDS[20]}`,
    read: false,
    createdAt: daysAgo(0),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "invite_confirmed",
    title: "Guest Confirmed",
    body: "Priya Sharma confirmed for Interview: Crypto VC Outlook next week",
    link: `/content-blocks/${CB_IDS[26]}`,
    read: false,
    createdAt: daysAgo(0),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "guest_milestone",
    title: "Guest Milestone",
    body: "Marco Alvarez just hit 25 total appearances! Consider a special segment.",
    link: `/guests/${G_IDS[0]}`,
    read: false,
    createdAt: daysAgo(0),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "show_live",
    title: "Show Is Live",
    body: "Today's Macro & Crypto Outlook is now live with 2 guests",
    link: `/content-blocks/${CB_IDS[12]}`,
    read: false,
    createdAt: daysAgo(0),
  },
  {
    id: uid(),
    userId: USER_TROY,
    type: "invite_declined",
    title: "Guest Declined",
    body: "Sally Worthington declined Friday Night: Week in Review - prefers pre-recorded only",
    link: `/content-blocks/${CB_IDS[27]}`,
    read: false,
    createdAt: daysAgo(0),
  },
];

// ─── 9. DM Templates ───────────────────────────────────────────────────────

export const dmTemplatesData: DmTemplate[] = [
  {
    id: uid(),
    name: "New Guest Invite",
    content:
      "Hey {guest_name}! Would love to have you on {show_name} this {date} at {time}. We cover everything from market moves to deep dives. Our audience would love your perspective. You in? 🎙️",
    showId: null,
    isDefault: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(30),
  },
  {
    id: uid(),
    name: "Returning Guest",
    content:
      "Hey {guest_name}! It's been a while since your last appearance and the audience has been asking about you. We've got a great lineup for {show_name} on {date} at {time} - would love to have you back. What do you say?",
    showId: null,
    isDefault: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(30),
  },
  {
    id: uid(),
    name: "Premium Guest",
    content:
      "Hi {guest_name}, huge fan of your work. I'm reaching out from Wolf Financial - we run several shows covering crypto and macro with a combined audience of 200k+. We'd be honored to feature you on {show_name} on {date} at {time}. Happy to work around your schedule. Let me know if you're interested!",
    showId: null,
    isDefault: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(30),
  },
  {
    id: uid(),
    name: "Follow Up",
    content:
      "Hey {guest_name}, just following up on our invite for {show_name} on {date}. Totally understand if the timing doesn't work - we can always find another slot that fits your schedule better. Let me know either way! 🙏",
    showId: null,
    isDefault: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(30),
  },
];

// ─── CRUD Helper Functions ──────────────────────────────────────────────────

// ── Guests ──

export function getGuests(filters?: {
  search?: string;
  lifecycleStage?: string;
  categoryTag?: string;
  source?: string;
}): Guest[] {
  let result = [...guestsData];
  if (!filters) return result;

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (g) =>
        (g.name ?? "").toLowerCase().includes(q) ||
        (g.xHandle ?? "").toLowerCase().includes(q) ||
        (g.bio ?? "").toLowerCase().includes(q),
    );
  }
  if (filters.lifecycleStage) {
    result = result.filter((g) => g.lifecycleStage === filters.lifecycleStage);
  }
  if (filters.categoryTag) {
    result = result.filter((g) =>
      g.categoryTags?.includes(filters.categoryTag!),
    );
  }
  if (filters.source) {
    result = result.filter((g) => g.source === filters.source);
  }
  return result;
}

export function getGuestById(id: string): Guest | undefined {
  return guestsData.find((g) => g.id === id);
}

export function createGuest(data: Partial<Guest>): Guest {
  const guest: Guest = {
    id: uid(),
    xHandle: null,
    name: null,
    email: null,
    phone: null,
    bio: null,
    profileImageUrl: null,
    followerCount: 0,
    categoryTags: null,
    contentTypeFit: null,
    availabilityDays: null,
    availabilityNotes: null,
    frequency: null,
    lifecycleStage: "prospect",
    pauseUntil: null,
    pauseReason: null,
    source: null,
    qualityScore: 5.0,
    responseRate: 0,
    totalAppearances: 0,
    lastAppearanceDate: null,
    lastContactedDate: null,
    dmsOpen: true,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };
  guestsData.push(guest);
  return guest;
}

export function updateGuest(
  id: string,
  data: Partial<Guest>,
): Guest | undefined {
  const idx = guestsData.findIndex((g) => g.id === id);
  if (idx === -1) return undefined;
  guestsData[idx] = { ...guestsData[idx], ...data, updatedAt: new Date() };
  return guestsData[idx];
}

export function deleteGuest(id: string): boolean {
  const idx = guestsData.findIndex((g) => g.id === id);
  if (idx === -1) return false;
  guestsData.splice(idx, 1);
  return true;
}

// ── Shows ──

export function getShows(): Show[] {
  return [...showsData];
}

export function getShowById(id: string): Show | undefined {
  return showsData.find((s) => s.id === id);
}

export function createShow(data: Partial<Show>): Show {
  const show: Show = {
    id: uid(),
    name: null,
    color: null,
    format: null,
    defaultHostIds: null,
    defaultDayOfWeek: null,
    defaultTime: null,
    defaultDurationMinutes: null,
    guestSlots: null,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };
  showsData.push(show);
  return show;
}

export function updateShow(
  id: string,
  data: Partial<Show>,
): Show | undefined {
  const idx = showsData.findIndex((s) => s.id === id);
  if (idx === -1) return undefined;
  showsData[idx] = { ...showsData[idx], ...data, updatedAt: new Date() };
  return showsData[idx];
}

// ── Content Blocks ──

export function getContentBlocks(filters?: {
  dateFrom?: string;
  dateTo?: string;
  showId?: string;
  status?: string;
}): ContentBlock[] {
  let result = [...contentBlocksData];
  if (!filters) return result;

  if (filters.dateFrom) {
    result = result.filter((cb) => (cb.date ?? "") >= filters.dateFrom!);
  }
  if (filters.dateTo) {
    result = result.filter((cb) => (cb.date ?? "") <= filters.dateTo!);
  }
  if (filters.showId) {
    result = result.filter((cb) => cb.showId === filters.showId);
  }
  if (filters.status) {
    result = result.filter((cb) => cb.status === filters.status);
  }
  return result;
}

export function getContentBlockById(id: string): ContentBlock | undefined {
  return contentBlocksData.find((cb) => cb.id === id);
}

export function createContentBlock(data: Partial<ContentBlock>): ContentBlock {
  const cb: ContentBlock = {
    id: uid(),
    showId: null,
    title: null,
    date: null,
    timeStart: null,
    timeEnd: null,
    hostIds: null,
    guestSlotsTotal: null,
    status: "needs_guests",
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };
  contentBlocksData.push(cb);
  return cb;
}

export function updateContentBlock(
  id: string,
  data: Partial<ContentBlock>,
): ContentBlock | undefined {
  const idx = contentBlocksData.findIndex((cb) => cb.id === id);
  if (idx === -1) return undefined;
  contentBlocksData[idx] = {
    ...contentBlocksData[idx],
    ...data,
    updatedAt: new Date(),
  };
  return contentBlocksData[idx];
}

// ── Invites ──

export function getInvites(filters?: {
  contentBlockId?: string;
  guestId?: string;
  status?: string;
}): Invite[] {
  let result = [...invitesData];
  if (!filters) return result;

  if (filters.contentBlockId) {
    result = result.filter((i) => i.contentBlockId === filters.contentBlockId);
  }
  if (filters.guestId) {
    result = result.filter((i) => i.guestId === filters.guestId);
  }
  if (filters.status) {
    result = result.filter((i) => i.status === filters.status);
  }
  return result;
}

export function getInviteById(id: string): Invite | undefined {
  return invitesData.find((i) => i.id === id);
}

export function createInvite(data: Partial<Invite>): Invite {
  const invite: Invite = {
    id: uid(),
    guestId: null,
    contentBlockId: null,
    invitedByUserId: null,
    channel: null,
    messageSent: null,
    sentAt: null,
    status: "draft",
    followUpCount: 0,
    lastFollowUpAt: null,
    nextFollowUpAt: null,
    declineReason: null,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };
  invitesData.push(invite);
  return invite;
}

export function updateInvite(
  id: string,
  data: Partial<Invite>,
): Invite | undefined {
  const idx = invitesData.findIndex((i) => i.id === id);
  if (idx === -1) return undefined;
  invitesData[idx] = { ...invitesData[idx], ...data, updatedAt: new Date() };
  return invitesData[idx];
}

// ── Appearances ──

export function getAppearances(filters?: {
  guestId?: string;
  contentBlockId?: string;
}): Appearance[] {
  let result = [...appearancesData];
  if (!filters) return result;

  if (filters.guestId) {
    result = result.filter((a) => a.guestId === filters.guestId);
  }
  if (filters.contentBlockId) {
    result = result.filter((a) => a.contentBlockId === filters.contentBlockId);
  }
  return result;
}

export function createAppearance(data: Partial<Appearance>): Appearance {
  const appearance: Appearance = {
    id: uid(),
    guestId: null,
    contentBlockId: null,
    quickRating: null,
    tags: null,
    taggedByUserId: null,
    notes: null,
    createdAt: new Date(),
    ...data,
  };
  appearancesData.push(appearance);
  return appearance;
}

// ── Interactions ──

export function getInteractions(filters?: {
  guestId?: string;
  limit?: number;
}): Interaction[] {
  let result = [...interactionsData];

  if (filters?.guestId) {
    result = result.filter((i) => i.guestId === filters.guestId);
  }

  // Sort by createdAt descending (most recent first)
  result.sort(
    (a, b) =>
      (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
  );

  if (filters?.limit && filters.limit > 0) {
    result = result.slice(0, filters.limit);
  }

  return result;
}

export function createInteraction(data: Partial<Interaction>): Interaction {
  const interaction: Interaction = {
    id: uid(),
    guestId: null,
    userId: null,
    type: null,
    content: null,
    inviteId: null,
    createdAt: new Date(),
    ...data,
  };
  interactionsData.push(interaction);
  return interaction;
}

// ── Notifications ──

export function getNotifications(userId: string): Notification[] {
  return notificationsData
    .filter((n) => n.userId === userId)
    .sort(
      (a, b) =>
        (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
    );
}

export function markNotificationRead(id: string): void {
  const n = notificationsData.find((n) => n.id === id);
  if (n) n.read = true;
}

export function markAllNotificationsRead(userId: string): void {
  notificationsData
    .filter((n) => n.userId === userId)
    .forEach((n) => {
      n.read = true;
    });
}

// ── DM Templates ──

export function getDmTemplates(): DmTemplate[] {
  return [...dmTemplatesData];
}

export function createDmTemplate(data: Partial<DmTemplate>): DmTemplate {
  const template: DmTemplate = {
    id: uid(),
    name: null,
    content: null,
    showId: null,
    isDefault: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };
  dmTemplatesData.push(template);
  return template;
}

export function updateDmTemplate(
  id: string,
  data: Partial<DmTemplate>,
): DmTemplate | undefined {
  const idx = dmTemplatesData.findIndex((t) => t.id === id);
  if (idx === -1) return undefined;
  dmTemplatesData[idx] = {
    ...dmTemplatesData[idx],
    ...data,
    updatedAt: new Date(),
  };
  return dmTemplatesData[idx];
}

export function deleteDmTemplate(id: string): boolean {
  const idx = dmTemplatesData.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  dmTemplatesData.splice(idx, 1);
  return true;
}

// ── Users ──

export function getUsers(): User[] {
  return [...usersData];
}

export function getUserById(id: string): User | undefined {
  return usersData.find((u) => u.id === id);
}

export function getCurrentUser(): User {
  return usersData.find((u) => u.xHandle === "@troylend")!;
}
