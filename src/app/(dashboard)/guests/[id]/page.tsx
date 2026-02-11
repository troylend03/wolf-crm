'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Send,
  Mail,
  Pencil,
  PauseCircle,
  ExternalLink,
  Calendar,
  Clock,
  Star,
  MessageSquare,
  X,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  Globe,
  Flag,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Instagram,
  Linkedin,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import { TagInput } from '@/components/shared/tag-input';
import { ActivityFeed } from '@/components/guests/activity-feed';
import { formatNumber, formatDate, formatRelative } from '@/lib/utils';
import type {
  Guest,
  GuestSource,
  LifecycleStage,
  QuickRating,
  InviteStatus,
  InviteChannel,
  ShowFormat,
  GuestFlag,
  TemperatureTag,
  PartnershipPotential,
  FollowerSnapshot,
  ConversationEntry,
} from '@/types';

// ─── Demo Data ────────────────────────────────────────────────────────────────

const CATEGORY_SUGGESTIONS = [
  'trader', 'analyst', 'reporter', 'influencer', 'crypto',
  'macro', 'options', 'stocks', 'bitcoin', 'defi',
];

interface DemoGuestFull extends Guest {
  history: {
    id: string;
    type: string;
    content: string;
    userName: string;
    createdAt: Date;
  }[];
  appearances: {
    id: string;
    date: Date;
    showName: string;
    showColor: string;
    quickRating: QuickRating | null;
    tags: string[];
  }[];
  invites: {
    id: string;
    sentAt: Date;
    showName: string;
    channel: InviteChannel;
    status: InviteStatus;
    sentBy: string;
  }[];
}

const DEMO_GUESTS: Record<string, DemoGuestFull> = {
  '1': {
    id: '1', name: 'Dan Niles', xHandle: 'danniles', email: 'dan@satorifund.com', phone: '+1 415 555 0142',
    bio: 'Founder & Portfolio Manager at Satori Fund. Regular CNBC contributor. 20+ years on Wall Street covering tech and macro.',
    profileImageUrl: null, followerCount: 385000, categoryTags: ['analyst', 'macro', 'stocks', 'tech'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['mon', 'tue', 'wed', 'thu'],
    availabilityNotes: 'Prefers morning slots before market open', frequency: 'weekly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 8.5,
    responseRate: 85, totalAppearances: 12, lastAppearanceDate: new Date('2025-01-28'),
    lastContactedDate: new Date('2025-02-01'), dmsOpen: true, notes: 'Great engagement. Audience loves his takes on tech earnings. Prefers 15-min segments.',
    createdAt: new Date('2024-06-15'), updatedAt: new Date('2025-02-01'),
    // New fields
    region: 'West Coast',
    timezone: 'America/Los_Angeles',
    flag: 'none',
    flagReason: null,
    flaggedBy: null,
    flaggedAt: null,
    temperatureTags: ['great_energy', 'knowledgeable', 'professional'],
    partnershipPotential: ['affiliate', 'collaborator'],
    partnershipNotes: 'Interested in co-hosting a quarterly macro review segment. Has mentioned potential affiliate deal for Satori Fund.',
    lastInvitedBy: 'Evan',
    lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-06-15'), count: 310000, source: 'first_contact' },
      { date: new Date('2024-10-08'), count: 335000, source: 'pre_appearance', showId: 'a5', showName: 'Wolf After Hours' },
      { date: new Date('2024-10-10'), count: 342000, source: 'post_appearance', showId: 'a5', showName: 'Wolf After Hours' },
      { date: new Date('2024-12-18'), count: 360000, source: 'pre_appearance', showId: 'a3', showName: 'Wolf Trading Live' },
      { date: new Date('2024-12-20'), count: 368000, source: 'post_appearance', showId: 'a3', showName: 'Wolf Trading Live' },
      { date: new Date('2025-01-14'), count: 375000, source: 'pre_appearance', showId: 'a2', showName: 'Wolf Financial Daily Space' },
      { date: new Date('2025-01-28'), count: 385000, source: 'post_appearance', showId: 'a1', showName: 'Wolf Financial Daily Space' },
    ],
    followerCountAtFirstContact: 310000,
    appearancesLast30Days: 2,
    appearancesLast60Days: 3,
    appearancesLast90Days: 4,
    daysSinceLastAppearance: 13,
    isRotationCandidate: false,
    instagramHandle: 'danniles_official',
    linkedinUrl: 'https://linkedin.com/in/danniles',
    communicationStyle: 'Responds quickly to X DMs from @WolfFinancial. Prefers short, direct messages. Address as Dan, not Daniel. Likes getting topic preview beforehand.',
    conversationHistory: [
      {
        id: 'conv-1', date: new Date(Date.now() - 9 * 86400000), fromAccount: '@WolfFinancial',
        channel: 'x_dm' as const, direction: 'outbound' as const,
        messagePreview: "Hey Dan! We'd love to have you back on the Daily Space this week. Topic is tech earnings — right up your alley.",
        sentBy: 'Evan',
      },
      {
        id: 'conv-2', date: new Date(Date.now() - 9 * 86400000 + 6300000), fromAccount: '@danniles',
        channel: 'x_dm' as const, direction: 'inbound' as const,
        messagePreview: "Would love to! Tuesday works for me. What time were you thinking?",
        sentBy: 'Dan Niles',
      },
      {
        id: 'conv-3', date: new Date(Date.now() - 13 * 86400000), fromAccount: 'chelsea@wolf.financial',
        channel: 'email' as const, direction: 'outbound' as const,
        messagePreview: "Hi Dan, here are the pre-show briefing notes for today's space. We'll be covering AAPL, MSFT, and NVDA earnings...",
        sentBy: 'Chelsea',
      },
      {
        id: 'conv-4', date: new Date(Date.now() - 20 * 86400000), fromAccount: 'chelsea@wolf.financial',
        channel: 'email' as const, direction: 'outbound' as const,
        messagePreview: "Thanks for an amazing segment today, Dan! Audience loved the AAPL breakdown. Hope to have you back soon.",
        sentBy: 'Chelsea',
      },
      {
        id: 'conv-5', date: new Date(Date.now() - 45 * 86400000), fromAccount: '@EvanWolf',
        channel: 'x_dm' as const, direction: 'outbound' as const,
        messagePreview: "Dan! Quick one — would you be down for Wolf Trading Live next Thursday? Macro deep dive.",
        sentBy: 'Evan',
      },
    ],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
    history: [
      { id: 'h1', type: 'invite_sent', content: 'Invited to Wolf Financial Daily Space (Feb 5)', userName: 'Evan', createdAt: new Date('2025-02-01T14:30:00') },
      { id: 'h2', type: 'invite_response', content: 'Confirmed for Wolf Financial Daily Space (Feb 5)', userName: 'Evan', createdAt: new Date('2025-02-01T16:15:00') },
      { id: 'h3', type: 'dm', content: 'Sent pre-show briefing notes via DM', userName: 'Chelsea', createdAt: new Date('2025-01-28T09:00:00') },
      { id: 'h4', type: 'comment', content: 'Rated fire on Wolf Financial Daily Space (Jan 28)', userName: 'Evan', createdAt: new Date('2025-01-28T12:30:00') },
      { id: 'h5', type: 'invite_sent', content: 'Invited to Wolf Financial Daily Space (Jan 28)', userName: 'Evan', createdAt: new Date('2025-01-25T10:00:00') },
      { id: 'h6', type: 'invite_response', content: 'Confirmed for Wolf Financial Daily Space (Jan 28)', userName: 'Evan', createdAt: new Date('2025-01-25T11:45:00') },
      { id: 'h7', type: 'email', content: 'Sent thank-you email after appearance', userName: 'Chelsea', createdAt: new Date('2025-01-22T15:00:00') },
      { id: 'h8', type: 'call', content: 'Quick call to discuss recurring guest slot', userName: 'Troy', createdAt: new Date('2025-01-15T10:30:00') },
      { id: 'h9', type: 'conference_meetup', content: 'Met at Bitcoin Miami 2024 - exchanged contacts', userName: 'Gav', createdAt: new Date('2024-12-10T18:00:00') },
      { id: 'h10', type: 'dm', content: 'Initial outreach via X DM', userName: 'Evan', createdAt: new Date('2024-06-15T12:00:00') },
    ],
    appearances: [
      { id: 'a1', date: new Date('2025-01-28'), showName: 'Wolf Financial Daily Space', showColor: '#0E61FC', quickRating: 'fire', tags: ['tech earnings', 'AAPL', 'macro'] },
      { id: 'a2', date: new Date('2025-01-14'), showName: 'Wolf Financial Daily Space', showColor: '#0E61FC', quickRating: 'solid', tags: ['CPI data', 'bonds'] },
      { id: 'a3', date: new Date('2024-12-18'), showName: 'Wolf Trading Live', showColor: '#22c55e', quickRating: 'fire', tags: ['year-end review', 'portfolio'] },
      { id: 'a4', date: new Date('2024-11-20'), showName: 'Wolf Financial Daily Space', showColor: '#0E61FC', quickRating: 'solid', tags: ['NVDA earnings', 'AI'] },
      { id: 'a5', date: new Date('2024-10-08'), showName: 'Wolf After Hours', showColor: '#f59e0b', quickRating: 'fire', tags: ['election markets', 'macro outlook'] },
    ],
    invites: [
      { id: 'i1', sentAt: new Date('2025-02-01'), showName: 'Wolf Financial Daily Space', channel: 'x_dm', status: 'confirmed', sentBy: 'Evan' },
      { id: 'i2', sentAt: new Date('2025-01-25'), showName: 'Wolf Financial Daily Space', channel: 'x_dm', status: 'confirmed', sentBy: 'Evan' },
      { id: 'i3', sentAt: new Date('2025-01-10'), showName: 'Wolf Bitcoin Weekly', channel: 'email', status: 'declined', sentBy: 'Chelsea' },
      { id: 'i4', sentAt: new Date('2024-12-15'), showName: 'Wolf Trading Live', channel: 'x_dm', status: 'confirmed', sentBy: 'Evan' },
      { id: 'i5', sentAt: new Date('2024-11-15'), showName: 'Wolf Financial Daily Space', channel: 'x_dm', status: 'confirmed', sentBy: 'Evan' },
      { id: 'i6', sentAt: new Date('2024-10-02'), showName: 'Wolf After Hours', channel: 'email', status: 'confirmed', sentBy: 'Troy' },
    ],
  },
};

// Generate placeholder profiles for other IDs
function getGuestData(id: string): DemoGuestFull | null {
  if (DEMO_GUESTS[id]) return DEMO_GUESTS[id];
  // For IDs 2-25, return a basic profile
  const basicGuests: Record<string, {
    name: string; xHandle: string; followers: number; stage: LifecycleStage;
    score: number; tags: string[];
    region: string | null; timezone: string | null;
    flag: GuestFlag; flagReason: string | null; flaggedBy: string | null; flaggedAt: Date | null;
    temperatureTags: TemperatureTag[]; partnershipPotential: PartnershipPotential[];
    partnershipNotes: string | null;
    followerCountAtFirstContact: number | null;
    followerSnapshots: FollowerSnapshot[];
    appearancesLast30Days: number; appearancesLast60Days: number; appearancesLast90Days: number;
    daysSinceLastAppearance: number | null; isRotationCandidate: boolean;
  }> = {
    '2': {
      name: 'Scott Melker', xHandle: 'scottmelker', followers: 950000, stage: 'advocate', score: 9.2,
      tags: ['trader', 'crypto', 'bitcoin'],
      region: 'South', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'professional', 'knowledgeable'],
      partnershipPotential: ['affiliate', 'collaborator'],
      partnershipNotes: 'Potential cross-promotion with The Wolf Of All Streets podcast.',
      followerCountAtFirstContact: 780000,
      followerSnapshots: [
        { date: new Date('2024-03-01'), count: 780000, source: 'first_contact' },
        { date: new Date('2024-09-15'), count: 890000, source: 'periodic' },
        { date: new Date('2025-01-10'), count: 950000, source: 'post_appearance', showName: 'Wolf Financial Daily Space' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 3, appearancesLast90Days: 5,
      daysSinceLastAppearance: 20, isRotationCandidate: false,
    },
    '3': {
      name: 'Crypto Kaleo', xHandle: 'CryptoKaleo', followers: 620000, stage: 'retained', score: 7.8,
      tags: ['trader', 'crypto', 'bitcoin'],
      region: 'Midwest', timezone: 'America/Chicago',
      flag: 'caution', flagReason: 'Made some questionable calls on last show that upset audience. Monitor next appearance closely.', flaggedBy: 'Chelsea', flaggedAt: new Date('2025-01-20'),
      temperatureTags: ['unpredictable', 'great_energy'],
      partnershipPotential: ['street_team'],
      partnershipNotes: null,
      followerCountAtFirstContact: 520000,
      followerSnapshots: [
        { date: new Date('2024-04-10'), count: 520000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 620000, source: 'post_appearance', showName: 'Wolf Financial Daily Space' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
      daysSinceLastAppearance: 45, isRotationCandidate: false,
    },
    '4': {
      name: 'Hsaka', xHandle: 'HsakaTrades', followers: 410000, stage: 'appeared', score: 8.0,
      tags: ['trader', 'crypto', 'options'],
      region: 'International', timezone: 'Asia/Singapore',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'hard_to_schedule'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 380000,
      followerSnapshots: [
        { date: new Date('2024-07-20'), count: 380000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 410000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
      daysSinceLastAppearance: 75, isRotationCandidate: false,
    },
    '5': {
      name: 'GCR', xHandle: 'GCRClassic', followers: 310000, stage: 'prospect', score: 9.5,
      tags: ['trader', 'crypto', 'macro'],
      region: null, timezone: null,
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: [],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: null,
      followerSnapshots: [],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: null, isRotationCandidate: false,
    },
    '6': {
      name: 'Raoul Pal', xHandle: 'RaoulGMI', followers: 1020000, stage: 'advocate', score: 9.8,
      tags: ['analyst', 'macro', 'crypto'],
      region: 'International', timezone: 'Atlantic/Reykjavik',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'knowledgeable', 'professional'],
      partnershipPotential: ['sponsor', 'collaborator'],
      partnershipNotes: 'Exploring Real Vision x Wolf Financial content partnership.',
      followerCountAtFirstContact: 850000,
      followerSnapshots: [
        { date: new Date('2024-02-01'), count: 850000, source: 'first_contact' },
        { date: new Date('2024-08-01'), count: 940000, source: 'periodic' },
        { date: new Date('2025-01-10'), count: 1020000, source: 'post_appearance', showName: 'Wolf Financial Daily Space' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
      daysSinceLastAppearance: 15, isRotationCandidate: false,
    },
    '7': {
      name: 'Lyn Alden', xHandle: 'LynAldenContact', followers: 540000, stage: 'retained', score: 9.0,
      tags: ['analyst', 'macro', 'bitcoin'],
      region: 'Northeast', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'professional'],
      partnershipPotential: ['affiliate'],
      partnershipNotes: null,
      followerCountAtFirstContact: 420000,
      followerSnapshots: [
        { date: new Date('2024-03-15'), count: 420000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 540000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
      daysSinceLastAppearance: 40, isRotationCandidate: false,
    },
    '8': {
      name: 'Peter Schiff', xHandle: 'PeterSchiff', followers: 920000, stage: 'contacted', score: 7.5,
      tags: ['analyst', 'macro', 'stocks'],
      region: 'International', timezone: 'America/Puerto_Rico',
      flag: 'red_flag', flagReason: 'Publicly attacked Wolf Financial brand on X after being asked about Bitcoin. Sent aggressive DMs to Evan. Do not invite without Troy approval.',
      flaggedBy: 'Evan', flaggedAt: new Date('2025-01-05'),
      temperatureTags: ['unpredictable', 'toxic'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 900000,
      followerSnapshots: [
        { date: new Date('2024-09-01'), count: 900000, source: 'first_contact' },
        { date: new Date('2025-01-05'), count: 920000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: null, isRotationCandidate: false,
    },
    '9': {
      name: 'Jim Bianco', xHandle: 'biaboratory', followers: 280000, stage: 'responded', score: 8.2,
      tags: ['analyst', 'macro'],
      region: 'Midwest', timezone: 'America/Chicago',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'professional'],
      partnershipPotential: ['client'],
      partnershipNotes: null,
      followerCountAtFirstContact: 250000,
      followerSnapshots: [
        { date: new Date('2024-06-01'), count: 250000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 280000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
      daysSinceLastAppearance: 60, isRotationCandidate: false,
    },
    '10': {
      name: 'Zack Guzman', xHandle: 'zaboratory', followers: 125000, stage: 'advocate', score: 8.0,
      tags: ['reporter', 'crypto'],
      region: 'West Coast', timezone: 'America/Los_Angeles',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'professional'],
      partnershipPotential: ['collaborator'],
      partnershipNotes: null,
      followerCountAtFirstContact: 100000,
      followerSnapshots: [
        { date: new Date('2024-04-01'), count: 100000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 125000, source: 'periodic' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
      daysSinceLastAppearance: 10, isRotationCandidate: false,
    },
    '11': {
      name: 'Kate Rooney', xHandle: 'katerooney', followers: 89000, stage: 'prospect', score: 7.0,
      tags: ['reporter', 'crypto'],
      region: 'West Coast', timezone: 'America/Los_Angeles',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: [],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: null,
      followerSnapshots: [],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: null, isRotationCandidate: false,
    },
    '12': {
      name: 'Ran Neuner', xHandle: 'CryptoBanter', followers: 780000, stage: 'retained', score: 7.5,
      tags: ['influencer', 'crypto', 'bitcoin'],
      region: 'International', timezone: 'Africa/Johannesburg',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'unpredictable'],
      partnershipPotential: ['collaborator'],
      partnershipNotes: 'Possible Crypto Banter x Wolf cross-stream.',
      followerCountAtFirstContact: 650000,
      followerSnapshots: [
        { date: new Date('2024-05-01'), count: 650000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 780000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
      daysSinceLastAppearance: 65, isRotationCandidate: false,
    },
    '13': {
      name: 'Layah Heilpern', xHandle: 'LayahHeilpern', followers: 420000, stage: 'appeared', score: 6.8,
      tags: ['influencer', 'bitcoin', 'crypto'],
      region: 'International', timezone: 'Europe/London',
      flag: 'caution', flagReason: 'Promoted unvetted project during live show. Discuss ground rules before next booking.',
      flaggedBy: 'Troy', flaggedAt: new Date('2025-01-18'),
      temperatureTags: ['great_energy', 'unpredictable'],
      partnershipPotential: ['street_team'],
      partnershipNotes: null,
      followerCountAtFirstContact: 380000,
      followerSnapshots: [
        { date: new Date('2024-06-15'), count: 380000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 420000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 1,
      daysSinceLastAppearance: 50, isRotationCandidate: false,
    },
    '14': {
      name: 'Mario Nawfal', xHandle: 'MarioNawfal', followers: 1350000, stage: 'advocate', score: 7.2,
      tags: ['influencer', 'crypto', 'macro'],
      region: 'International', timezone: 'Asia/Dubai',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'professional'],
      partnershipPotential: ['collaborator', 'sponsor'],
      partnershipNotes: 'Has shown interest in sponsoring Wolf events. Huge reach.',
      followerCountAtFirstContact: 900000,
      followerSnapshots: [
        { date: new Date('2024-01-15'), count: 900000, source: 'first_contact' },
        { date: new Date('2024-07-01'), count: 1100000, source: 'periodic' },
        { date: new Date('2025-01-10'), count: 1350000, source: 'periodic' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 4,
      daysSinceLastAppearance: 8, isRotationCandidate: false,
    },
    '15': {
      name: 'Credible Crypto', xHandle: 'CredibleCrypto', followers: 390000, stage: 'retained', score: 7.8,
      tags: ['trader', 'crypto', 'bitcoin'],
      region: null, timezone: null,
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 340000,
      followerSnapshots: [
        { date: new Date('2024-05-01'), count: 340000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 390000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
      daysSinceLastAppearance: 35, isRotationCandidate: false,
    },
    '16': {
      name: 'Altcoin Sherpa', xHandle: 'AltcoinSherpa', followers: 215000, stage: 'appeared', score: 7.0,
      tags: ['trader', 'crypto', 'defi'],
      region: null, timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'hard_to_schedule'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 190000,
      followerSnapshots: [
        { date: new Date('2024-08-01'), count: 190000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 215000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: 120, isRotationCandidate: true,
    },
    '17': {
      name: 'Pentoshi', xHandle: 'Pentosh1', followers: 680000, stage: 'retained', score: 8.3,
      tags: ['trader', 'crypto', 'bitcoin'],
      region: null, timezone: null,
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'knowledgeable'],
      partnershipPotential: ['affiliate'],
      partnershipNotes: null,
      followerCountAtFirstContact: 580000,
      followerSnapshots: [
        { date: new Date('2024-04-01'), count: 580000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 680000, source: 'periodic' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
      daysSinceLastAppearance: 12, isRotationCandidate: false,
    },
    '18': {
      name: 'Cobie', xHandle: 'coaboratory', followers: 720000, stage: 'prospect', score: 9.0,
      tags: ['trader', 'crypto', 'defi'],
      region: null, timezone: null,
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: [],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: null,
      followerSnapshots: [],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: null, isRotationCandidate: false,
    },
    '19': {
      name: 'ZachXBT', xHandle: 'zachxbt', followers: 510000, stage: 'contacted', score: 8.8,
      tags: ['crypto', 'defi'],
      region: null, timezone: null,
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 480000,
      followerSnapshots: [
        { date: new Date('2024-10-01'), count: 480000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 510000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: null, isRotationCandidate: false,
    },
    '20': {
      name: 'Darius Dale', xHandle: '42aboratory', followers: 165000, stage: 'retained', score: 9.0,
      tags: ['analyst', 'macro'],
      region: 'Northeast', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'professional', 'great_energy'],
      partnershipPotential: ['client', 'affiliate'],
      partnershipNotes: '42 Macro partnership discussions ongoing.',
      followerCountAtFirstContact: 120000,
      followerSnapshots: [
        { date: new Date('2024-02-01'), count: 120000, source: 'first_contact' },
        { date: new Date('2024-08-01'), count: 145000, source: 'periodic' },
        { date: new Date('2025-01-10'), count: 165000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 3,
      daysSinceLastAppearance: 40, isRotationCandidate: false,
    },
    '21': {
      name: 'Luke Gromen', xHandle: 'LukeGromen', followers: 195000, stage: 'retained', score: 8.7,
      tags: ['analyst', 'macro', 'bitcoin'],
      region: 'Midwest', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'professional'],
      partnershipPotential: ['affiliate'],
      partnershipNotes: null,
      followerCountAtFirstContact: 150000,
      followerSnapshots: [
        { date: new Date('2024-03-01'), count: 150000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 195000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
      daysSinceLastAppearance: 70, isRotationCandidate: false,
    },
    '22': {
      name: 'Jeff Snider', xHandle: 'JeffSnider_AIP', followers: 110000, stage: 'appeared', score: 8.5,
      tags: ['analyst', 'macro'],
      region: 'South', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'dead_energy'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 95000,
      followerSnapshots: [
        { date: new Date('2024-07-01'), count: 95000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 110000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: 100, isRotationCandidate: true,
    },
    '23': {
      name: 'Willy Woo', xHandle: 'woonomic', followers: 970000, stage: 'retained', score: 8.8,
      tags: ['analyst', 'bitcoin', 'crypto'],
      region: 'International', timezone: 'Pacific/Auckland',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['knowledgeable', 'professional', 'hard_to_schedule'],
      partnershipPotential: ['affiliate'],
      partnershipNotes: null,
      followerCountAtFirstContact: 850000,
      followerSnapshots: [
        { date: new Date('2024-02-01'), count: 850000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 970000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
      daysSinceLastAppearance: 35, isRotationCandidate: false,
    },
    '24': {
      name: 'Gareth Soloway', xHandle: 'GarethSoloway', followers: 350000, stage: 'advocate', score: 7.8,
      tags: ['trader', 'stocks', 'crypto'],
      region: 'Northeast', timezone: 'America/New_York',
      flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
      temperatureTags: ['great_energy', 'professional'],
      partnershipPotential: ['affiliate', 'client'],
      partnershipNotes: null,
      followerCountAtFirstContact: 280000,
      followerSnapshots: [
        { date: new Date('2024-01-15'), count: 280000, source: 'first_contact' },
        { date: new Date('2025-01-10'), count: 350000, source: 'periodic' },
      ],
      appearancesLast30Days: 1, appearancesLast60Days: 3, appearancesLast90Days: 5,
      daysSinceLastAppearance: 5, isRotationCandidate: false,
    },
    '25': {
      name: 'Tone Vays', xHandle: 'ToneVays', followers: 155000, stage: 'paused', score: 7.2,
      tags: ['trader', 'bitcoin', 'options'],
      region: 'Northeast', timezone: 'America/New_York',
      flag: 'blacklisted',
      flagReason: 'Repeatedly made racist and sexist comments during live shows. Multiple audience complaints. Permanently banned from all Wolf shows.',
      flaggedBy: 'Troy', flaggedAt: new Date('2024-11-15'),
      temperatureTags: ['toxic', 'unpredictable'],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      followerCountAtFirstContact: 145000,
      followerSnapshots: [
        { date: new Date('2024-06-01'), count: 145000, source: 'first_contact' },
        { date: new Date('2024-11-15'), count: 155000, source: 'periodic' },
      ],
      appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
      daysSinceLastAppearance: 180, isRotationCandidate: false,
    },
  };

  const basic = basicGuests[id];
  if (!basic) return null;

  return {
    id,
    name: basic.name,
    xHandle: basic.xHandle,
    email: null,
    phone: null,
    bio: null,
    profileImageUrl: null,
    followerCount: basic.followers,
    categoryTags: basic.tags,
    contentTypeFit: ['spaces'],
    availabilityDays: ['mon', 'wed', 'fri'],
    availabilityNotes: null,
    frequency: 'monthly',
    lifecycleStage: basic.stage,
    pauseUntil: null,
    pauseReason: null,
    source: 'dm',
    qualityScore: basic.score,
    responseRate: 50,
    totalAppearances: 3,
    lastAppearanceDate: new Date('2025-01-10'),
    lastContactedDate: new Date('2025-01-15'),
    dmsOpen: true,
    notes: null,
    createdAt: new Date('2024-06-01'),
    updatedAt: new Date('2025-01-15'),
    // New fields
    region: basic.region,
    timezone: basic.timezone,
    flag: basic.flag,
    flagReason: basic.flagReason,
    flaggedBy: basic.flaggedBy,
    flaggedAt: basic.flaggedAt,
    temperatureTags: basic.temperatureTags,
    partnershipPotential: basic.partnershipPotential,
    partnershipNotes: basic.partnershipNotes,
    lastInvitedBy: 'Evan',
    lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: basic.followerSnapshots,
    followerCountAtFirstContact: basic.followerCountAtFirstContact,
    appearancesLast30Days: basic.appearancesLast30Days,
    appearancesLast60Days: basic.appearancesLast60Days,
    appearancesLast90Days: basic.appearancesLast90Days,
    daysSinceLastAppearance: basic.daysSinceLastAppearance,
    isRotationCandidate: basic.isRotationCandidate,
    instagramHandle: null,
    linkedinUrl: null,
    communicationStyle: null,
    conversationHistory: [],
    watchlistNote: null,
    spottedBy: null,
    spottedAt: null,
    spottedWhere: null,
    history: [
      { id: 'h1', type: 'invite_sent', content: `Invited to Wolf Financial Daily Space`, userName: 'Evan', createdAt: new Date('2025-01-15T10:00:00') },
      { id: 'h2', type: 'invite_response', content: `Confirmed for Wolf Financial Daily Space`, userName: 'Evan', createdAt: new Date('2025-01-15T12:00:00') },
      { id: 'h3', type: 'dm', content: 'Follow-up DM sent', userName: 'Chelsea', createdAt: new Date('2025-01-10T09:00:00') },
    ],
    appearances: [
      { id: 'a1', date: new Date('2025-01-10'), showName: 'Wolf Financial Daily Space', showColor: '#0E61FC', quickRating: 'solid', tags: ['crypto', 'market update'] },
    ],
    invites: [
      { id: 'i1', sentAt: new Date('2025-01-15'), showName: 'Wolf Financial Daily Space', channel: 'x_dm', status: 'confirmed', sentBy: 'Evan' },
      { id: 'i2', sentAt: new Date('2024-12-20'), showName: 'Wolf Bitcoin Weekly', channel: 'x_dm', status: 'no_response', sentBy: 'Chelsea' },
    ],
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function qualityColor(score: number | null): string {
  if (score === null) return 'text-[var(--text-tertiary)]';
  if (score >= 8) return 'text-[#4ade80]';
  if (score >= 5) return 'text-[#fbbf24]';
  return 'text-[#f87171]';
}

function qualityBg(score: number | null): string {
  if (score === null) return 'bg-[var(--text-tertiary)]/10';
  if (score >= 8) return 'bg-green-500/10';
  if (score >= 5) return 'bg-amber-500/10';
  return 'bg-red-500/10';
}

const RATING_EMOJI: Record<string, string> = {
  fire: '\uD83D\uDD25',
  solid: '\uD83D\uDC4D',
  meh: '\uD83D\uDE10',
  no_rebook: '\uD83D\uDEAB',
};

const CHANNEL_LABELS: Record<string, string> = {
  x_dm: 'X DM',
  email: 'Email',
  text: 'Text',
  in_person: 'In Person',
  self_scheduled: 'Self-Scheduled',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
};

const CHANNEL_BADGE_COLORS: Record<string, string> = {
  x_dm: 'bg-[#0E61FC]/15 text-[#0E61FC]',
  email: 'bg-purple-500/15 text-purple-400',
  instagram: 'bg-pink-500/15 text-pink-400',
  linkedin: 'bg-blue-500/15 text-blue-400',
  text: 'bg-green-500/15 text-green-400',
  in_person: 'bg-amber-500/15 text-amber-400',
};

const SOURCE_OPTIONS: { value: GuestSource; label: string }[] = [
  { value: 'dm', label: 'DM' },
  { value: 'conference', label: 'Conference' },
  { value: 'drippy', label: 'Drippy' },
  { value: 'referral', label: 'Referral' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'qr_code', label: 'QR Code' },
];

// Temperature tag config
const TEMPERATURE_TAG_CONFIG: Record<TemperatureTag, { label: string; emoji: string; color: string; bg: string }> = {
  great_energy: { label: 'Great Energy', emoji: '\u26A1', color: 'text-green-400', bg: 'bg-green-500/15 border-green-500/30' },
  knowledgeable: { label: 'Knowledgeable', emoji: '\uD83E\uDDE0', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30' },
  dead_energy: { label: 'Dead Energy', emoji: '\uD83D\uDC80', color: 'text-gray-400', bg: 'bg-gray-500/15 border-gray-500/30' },
  toxic: { label: 'Toxic', emoji: '\u2620\uFE0F', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/30' },
  hard_to_schedule: { label: 'Hard to Schedule', emoji: '\u23F0', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/30' },
  professional: { label: 'Professional', emoji: '\uD83D\uDCBC', color: 'text-teal-400', bg: 'bg-teal-500/15 border-teal-500/30' },
  unpredictable: { label: 'Unpredictable', emoji: '\uD83C\uDFB2', color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/30' },
};

// Temperature tag tooltip text
const TEMP_TAG_TOOLTIPS: Record<string, string> = {
  great_energy: 'Brings high energy and enthusiasm. Audience loves them.',
  knowledgeable: 'Deep expertise in their field. Real insights, not just opinions.',
  dead_energy: 'Low energy on-air. May need a stronger co-guest to balance.',
  toxic: 'Has made inappropriate comments. Use extreme caution.',
  hard_to_schedule: 'Frequently cancels or is difficult to pin down on dates.',
  professional: 'Reliable, punctual, and easy to work with.',
  unpredictable: 'Can be amazing or problematic. You never know what you\'ll get.',
};

// Partnership potential config
const PARTNERSHIP_CONFIG: Record<Exclude<PartnershipPotential, 'none'>, { label: string; color: string; bg: string }> = {
  affiliate: { label: 'Affiliate', color: 'text-green-400', bg: 'bg-green-500/15 border-green-500/30' },
  client: { label: 'Client', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30' },
  street_team: { label: 'Street Team', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/30' },
  sponsor: { label: 'Sponsor', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
  collaborator: { label: 'Collaborator', color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/30' },
};

// Region options for dropdown
const REGION_OPTIONS = [
  'West Coast', 'Northeast', 'South', 'Midwest', 'International',
];

// Timezone options for dropdown
const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'Eastern (ET)' },
  { value: 'America/Chicago', label: 'Central (CT)' },
  { value: 'America/Denver', label: 'Mountain (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific (PT)' },
  { value: 'America/Puerto_Rico', label: 'Atlantic (AST)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Berlin', label: 'Central Europe (CET)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Pacific/Auckland', label: 'New Zealand (NZST)' },
  { value: 'Africa/Johannesburg', label: 'South Africa (SAST)' },
  { value: 'Atlantic/Reykjavik', label: 'Iceland (GMT)' },
];

function getLocalTime(timezone: string): string {
  try {
    return new Date().toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '--:--';
  }
}

function getTimezoneLabel(tz: string): string {
  const found = TIMEZONE_OPTIONS.find((o) => o.value === tz);
  return found ? found.label : tz;
}

// ─── Component ────────────────────────────────────────────────────────────────

type TabKey = 'overview' | 'history' | 'appearances' | 'invites' | 'conversations';

export default function GuestProfilePage() {
  const rawId = useParams().id;
  const guestId = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');
  const router = useRouter();

  const initialGuest = getGuestData(guestId);
  const [guest, setGuest] = useState<DemoGuestFull | null>(initialGuest);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [showPartnershipNotes, setShowPartnershipNotes] = useState(false);

  // Edit form
  const [editForm, setEditForm] = useState({
    name: '',
    xHandle: '',
    email: '',
    phone: '',
    bio: '',
    categoryTags: [] as string[],
    contentTypeFit: [] as string[],
    source: '' as GuestSource | '',
    notes: '',
    region: '' as string,
    timezone: '' as string,
    temperatureTags: [] as TemperatureTag[],
    partnershipPotential: [] as PartnershipPotential[],
    partnershipNotes: '' as string,
    instagramHandle: '' as string,
    linkedinUrl: '' as string,
    communicationStyle: '' as string,
  });

  // Pause form
  const [pauseDuration, setPauseDuration] = useState<'30' | '60' | '90'>('30');
  const [pauseReason, setPauseReason] = useState('');

  // Flag form
  const [flagForm, setFlagForm] = useState<{ flag: GuestFlag; reason: string }>({
    flag: 'none',
    reason: '',
  });

  if (!guest) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-[var(--text-secondary)]">Guest not found</p>
        <button
          onClick={() => router.push('/guests')}
          className="mt-4 inline-flex items-center gap-2 text-sm text-[#0E61FC] hover:text-[#0A4FD4]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Guest CRM
        </button>
      </div>
    );
  }

  const openEditModal = () => {
    setEditForm({
      name: guest.name,
      xHandle: guest.xHandle || '',
      email: guest.email || '',
      phone: guest.phone || '',
      bio: guest.bio || '',
      categoryTags: guest.categoryTags || [],
      contentTypeFit: guest.contentTypeFit || [],
      source: (guest.source || '') as GuestSource | '',
      notes: guest.notes || '',
      region: guest.region || '',
      timezone: guest.timezone || '',
      temperatureTags: [...guest.temperatureTags],
      partnershipPotential: [...guest.partnershipPotential],
      partnershipNotes: guest.partnershipNotes || '',
      instagramHandle: guest.instagramHandle || '',
      linkedinUrl: guest.linkedinUrl || '',
      communicationStyle: guest.communicationStyle || '',
    });
    setShowEditModal(true);
  };

  const openFlagModal = () => {
    setFlagForm({
      flag: guest.flag,
      reason: guest.flagReason || '',
    });
    setShowFlagModal(true);
  };

  const toggleEditContentType = (type: string) => {
    setEditForm((prev) => ({
      ...prev,
      contentTypeFit: prev.contentTypeFit.includes(type)
        ? prev.contentTypeFit.filter((t) => t !== type)
        : [...prev.contentTypeFit, type],
    }));
  };

  const toggleEditTemperatureTag = (tag: TemperatureTag) => {
    setEditForm((prev) => ({
      ...prev,
      temperatureTags: prev.temperatureTags.includes(tag)
        ? prev.temperatureTags.filter((t) => t !== tag)
        : [...prev.temperatureTags, tag],
    }));
  };

  const toggleEditPartnership = (p: PartnershipPotential) => {
    setEditForm((prev) => {
      if (p === 'none') {
        return { ...prev, partnershipPotential: ['none'] };
      }
      const filtered = prev.partnershipPotential.filter((x) => x !== 'none');
      return {
        ...prev,
        partnershipPotential: filtered.includes(p)
          ? filtered.filter((x) => x !== p)
          : [...filtered, p],
      };
    });
  };

  // Toggle temperature tag directly on profile (overview tab)
  const toggleGuestTemperatureTag = (tag: TemperatureTag) => {
    setGuest((prev) =>
      prev
        ? {
            ...prev,
            temperatureTags: prev.temperatureTags.includes(tag)
              ? prev.temperatureTags.filter((t) => t !== tag)
              : [...prev.temperatureTags, tag],
            updatedAt: new Date(),
          }
        : prev
    );
  };

  // Toggle partnership potential directly on profile
  const toggleGuestPartnership = (p: PartnershipPotential) => {
    setGuest((prev) => {
      if (!prev) return prev;
      if (p === 'none') {
        return { ...prev, partnershipPotential: ['none'], updatedAt: new Date() };
      }
      const filtered = prev.partnershipPotential.filter((x) => x !== 'none');
      return {
        ...prev,
        partnershipPotential: filtered.includes(p)
          ? filtered.filter((x) => x !== p)
          : [...filtered, p],
        updatedAt: new Date(),
      };
    });
  };

  // Follower growth calculation
  const currentFollowers = guest.followerCount ?? 0;
  const firstContactFollowers = guest.followerCountAtFirstContact ?? 0;
  const followerGrowth = currentFollowers - firstContactFollowers;
  const followerGrowthPct = firstContactFollowers > 0 ? ((followerGrowth / firstContactFollowers) * 100).toFixed(1) : '0';

  // Flag validation
  const flagNeedsReason = flagForm.flag === 'red_flag' || flagForm.flag === 'blacklisted';
  const canSaveFlag = !flagNeedsReason || flagForm.reason.trim().length > 0;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'history', label: 'History' },
    { key: 'appearances', label: `Appearances (${guest.appearances.length})` },
    { key: 'invites', label: `Invites (${guest.invites.length})` },
    { key: 'conversations', label: `Conversations (${guest.conversationHistory?.length ?? 0})` },
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => router.push('/guests')}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Guest CRM
      </button>

      {/* ─── Header ──────────────────────────────────────────────────────── */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        {/* Flag Banner */}
        {guest.flag !== 'none' && (
          <div
            className={`mb-5 flex items-start gap-3 rounded-lg border px-4 py-3 ${
              guest.flag === 'blacklisted'
                ? 'border-red-500/40 bg-red-500/10'
                : guest.flag === 'red_flag'
                ? 'border-orange-500/40 bg-orange-500/10'
                : 'border-yellow-500/40 bg-yellow-500/10'
            }`}
          >
            {guest.flag === 'blacklisted' && <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />}
            {guest.flag === 'red_flag' && <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />}
            {guest.flag === 'caution' && <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className={`text-sm font-semibold ${
                  guest.flag === 'blacklisted' ? 'text-red-400' : guest.flag === 'red_flag' ? 'text-orange-400' : 'text-yellow-400'
                }`}>
                  {guest.flag === 'blacklisted' ? 'Blacklisted' : guest.flag === 'red_flag' ? 'Red Flag' : 'Caution'}
                </p>
                <InfoTooltip text="Blacklisted = banned. Red Flag = serious concern. Caution = minor note from team." />
              </div>
              {guest.flagReason && (
                <p className={`mt-0.5 text-sm ${
                  guest.flag === 'blacklisted' ? 'text-red-300/80' : guest.flag === 'red_flag' ? 'text-orange-300/80' : 'text-yellow-300/80'
                }`}>
                  {guest.flagReason}
                </p>
              )}
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Flagged by {guest.flaggedBy || 'Unknown'}
                {guest.flaggedAt && <> on {formatDate(guest.flaggedAt)}</>}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={guest.name} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">{guest.name}</h1>
              <div className="flex flex-wrap items-center gap-3">
                {guest.xHandle && (
                  <a
                    href={`https://x.com/${guest.xHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#0E61FC] hover:text-[#0A4FD4]"
                  >
                    @{guest.xHandle}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {guest.instagramHandle && (
                  <a
                    href={`https://instagram.com/${guest.instagramHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#E1306C] hover:text-[#C13584]"
                  >
                    <Instagram className="h-4 w-4" />
                    @{guest.instagramHandle}
                  </a>
                )}
                {guest.linkedinUrl && (
                  <a
                    href={guest.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#0A66C2] hover:text-[#004182]"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn Profile
                  </a>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {guest.followerCount && (
                  <span className="text-sm text-[var(--text-secondary)]">
                    {formatNumber(guest.followerCount)} followers
                  </span>
                )}
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={guest.lifecycleStage} />
                  <InfoTooltip text="Prospect = new lead. Contacted = reached out. Responded = replied. Appeared = been on a show. Retained = repeat. Advocate = promotes Wolf." />
                </div>
                {guest.qualityScore !== null && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-lg font-bold ${qualityColor(guest.qualityScore)} ${qualityBg(guest.qualityScore)}`}
                  >
                    <Star className="h-4 w-4" />
                    {guest.qualityScore.toFixed(1)}
                    <InfoTooltip text="Quality Score (0-10). Based on post-show ratings, audience engagement, and team feedback." />
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => router.push('/invites')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4]"
            >
              <Send className="h-4 w-4" />
              Send Invite
            </button>
            <button
              onClick={() => { if (guest.email) window.open('mailto:' + guest.email); }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <Mail className="h-4 w-4" />
              Send Email
            </button>
            <button
              onClick={openEditModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
            <button
              onClick={openFlagModal}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                guest.flag !== 'none'
                  ? 'border-orange-500/30 text-orange-400 hover:bg-orange-500/10'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Flag className="h-4 w-4" />
              Flag Guest
            </button>
            <button
              onClick={() => setShowPauseModal(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
            >
              <PauseCircle className="h-4 w-4" />
              Pause
            </button>
          </div>
        </div>
      </div>

      {/* ─── Tabs ────────────────────────────────────────────────────────── */}
      <div className="border-b border-[var(--border-subtle)]">
        <div className="flex gap-0 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {tab.label}
                {tab.key === 'conversations' && (
                  <InfoTooltip text="Every DM and email between the team and this guest, across all accounts." />
                )}
              </span>
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0E61FC]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Tab Content ─────────────────────────────────────────────────── */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Bio */}
            {guest.bio && (
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  Bio
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{guest.bio}</p>
              </div>
            )}

            {/* Category Tags */}
            {guest.categoryTags && guest.categoryTags.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  Category Tags
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {guest.categoryTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-hover)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Temperature Tags */}
            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <div className="flex items-center gap-1.5">
                  <span>Temperature Tags</span>
                  <InfoTooltip text="Quick labels for what this guest is like on-air. Helps the team know what to expect." />
                </div>
              </h3>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TEMPERATURE_TAG_CONFIG) as TemperatureTag[]).map((tag) => {
                  const cfg = TEMPERATURE_TAG_CONFIG[tag];
                  const isActive = guest.temperatureTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleGuestTemperatureTag(tag)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? `${cfg.bg} ${cfg.color}`
                          : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)] hover:text-[var(--text-tertiary)]'
                      }`}
                    >
                      <span>{cfg.emoji}</span>
                      {cfg.label}
                      {TEMP_TAG_TOOLTIPS[tag] && <InfoTooltip text={TEMP_TAG_TOOLTIPS[tag]} position="bottom" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Partnership Potential */}
            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <div className="flex items-center gap-1.5">
                  <span>Partnership Potential</span>
                  <InfoTooltip text="Business opportunities beyond appearances — affiliates, sponsors, collaborators." />
                </div>
              </h3>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PARTNERSHIP_CONFIG) as Exclude<PartnershipPotential, 'none'>[]).map((p) => {
                  const cfg = PARTNERSHIP_CONFIG[p];
                  const isActive = guest.partnershipPotential.includes(p);
                  return (
                    <button
                      key={p}
                      onClick={() => toggleGuestPartnership(p)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? `${cfg.bg} ${cfg.color}`
                          : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)] hover:text-[var(--text-tertiary)]'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              {/* Partnership Notes (collapsible) */}
              <div className="mt-3">
                <button
                  onClick={() => setShowPartnershipNotes((p) => !p)}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-tertiary)] transition-colors"
                >
                  {showPartnershipNotes ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  Partnership Notes
                </button>
                {showPartnershipNotes && (
                  <textarea
                    value={guest.partnershipNotes || ''}
                    onChange={(e) =>
                      setGuest((prev) =>
                        prev ? { ...prev, partnershipNotes: e.target.value || null, updatedAt: new Date() } : prev
                      )
                    }
                    placeholder="Add partnership notes..."
                    rows={2}
                    className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                  />
                )}
              </div>
            </div>

            {/* Grid of details */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Content Type Fit */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  Content Type Fit
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {guest.contentTypeFit?.map((type) => (
                    <span
                      key={type}
                      className="rounded-md bg-[#0E61FC]/10 px-2.5 py-1 text-xs font-medium capitalize text-[#0E61FC]"
                    >
                      {type}
                    </span>
                  )) || (
                    <span className="text-sm text-[var(--text-tertiary)]">&mdash;</span>
                  )}
                </div>
              </div>

              {/* Availability */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  Availability
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {guest.availabilityDays?.map((day) => (
                    <span
                      key={day}
                      className="rounded-md bg-[var(--bg-hover)] px-2 py-1 text-xs font-medium uppercase text-[var(--text-secondary)]"
                    >
                      {day}
                    </span>
                  )) || (
                    <span className="text-sm text-[var(--text-tertiary)]">&mdash;</span>
                  )}
                </div>
                {guest.availabilityNotes && (
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">{guest.availabilityNotes}</p>
                )}
              </div>

              {/* Frequency */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Frequency Preference
                </h3>
                <span className="text-sm capitalize text-[var(--text-tertiary)]">
                  {guest.frequency || '\u2014'}
                </span>
              </div>

              {/* Region */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    Region
                  </span>
                </h3>
                <span className="text-sm text-[var(--text-tertiary)]">
                  {guest.region || '\u2014'}
                </span>
              </div>

              {/* Timezone */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Timezone
                  </span>
                </h3>
                <span className="text-sm text-[var(--text-tertiary)]">
                  {guest.timezone ? getTimezoneLabel(guest.timezone) : '\u2014'}
                </span>
                {guest.timezone && (
                  <p className="mt-0.5 text-xs text-[#0E61FC]">
                    Local time: {getLocalTime(guest.timezone)}
                  </p>
                )}
              </div>

              {/* Source */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Source
                </h3>
                <span className="text-sm capitalize text-[var(--text-tertiary)]">
                  {guest.source?.replace('_', ' ') || '\u2014'}
                </span>
              </div>

              {/* Response Rate */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1.5">
                    <span>Response Rate</span>
                    <InfoTooltip text="Percentage of your invites this guest has responded to. Low = hard to book." />
                  </div>
                </h3>
                <span className="text-sm text-[var(--text-tertiary)]">
                  {guest.responseRate !== null ? `${guest.responseRate}%` : '\u2014'}
                </span>
              </div>

              {/* DMs Open */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  DMs Open
                </h3>
                <span className={`text-sm ${guest.dmsOpen ? 'text-green-400' : 'text-red-400'}`}>
                  {guest.dmsOpen ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {/* Notes */}
            {guest.notes && (
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  Notes
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-tertiary)]">{guest.notes}</p>
              </div>
            )}

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {/* Appearances card — with windowed counts */}
              <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Appearances</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {guest.totalAppearances ?? 0}
                </p>
                <div className="mt-2 space-y-0.5">
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    30d: <span className="text-[var(--text-tertiary)]">{guest.appearancesLast30Days}</span>
                    {' / '}60d: <span className="text-[var(--text-tertiary)]">{guest.appearancesLast60Days}</span>
                    {' / '}90d: <span className="text-[var(--text-tertiary)]">{guest.appearancesLast90Days}</span>
                  </p>
                </div>
                {guest.isRotationCandidate && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-400">
                    <RotateCcw className="h-3 w-3" />
                    Rotation Candidate
                  </span>
                )}
                {guest.daysSinceLastAppearance !== null && guest.daysSinceLastAppearance >= 90 && !guest.isRotationCandidate && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-400">
                    <RotateCcw className="h-3 w-3" />
                    Rotation Candidate
                  </span>
                )}
              </div>
              <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Send className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Invites</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {guest.invites.length}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Clock className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Last Appeared</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {guest.lastAppearanceDate
                    ? formatRelative(guest.lastAppearanceDate)
                    : 'Never'}
                </p>
                {guest.daysSinceLastAppearance !== null && (
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{guest.daysSinceLastAppearance}d ago</p>
                )}
              </div>
              <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Last Contacted</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {guest.lastContactedDate
                    ? formatRelative(guest.lastContactedDate)
                    : 'Never'}
                </p>
              </div>
            </div>

            {/* Follower Growth Section */}
            {(guest.followerCountAtFirstContact !== null || guest.followerSnapshots.length > 0) && (
              <div>
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Follower Growth
                    <InfoTooltip text="Tracks this guest's follower count over time since first contact." />
                  </span>
                </h3>

                {/* Summary cards */}
                <div className="mb-4 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">At First Contact</p>
                    <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                      {guest.followerCountAtFirstContact !== null
                        ? formatNumber(guest.followerCountAtFirstContact)
                        : '\u2014'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">Current</p>
                    <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                      {guest.followerCount !== null ? formatNumber(guest.followerCount) : '\u2014'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">Growth</p>
                    <p className={`mt-1 text-lg font-bold ${followerGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {followerGrowth >= 0 ? '+' : ''}{formatNumber(followerGrowth)}{' '}
                      <span className="text-sm font-normal">({followerGrowthPct}%)</span>
                    </p>
                  </div>
                </div>

                {/* Snapshots table */}
                {guest.followerSnapshots.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border)] bg-[var(--bg)]">
                          <th className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">Date</th>
                          <th className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">Count</th>
                          <th className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">Source</th>
                          <th className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">Show</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {[...guest.followerSnapshots].reverse().map((snap, idx) => (
                          <tr key={idx} className="hover:bg-[var(--bg-secondary)]">
                            <td className="px-3 py-2 text-[var(--text-tertiary)]">{formatDate(snap.date)}</td>
                            <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{formatNumber(snap.count)}</td>
                            <td className="px-3 py-2">
                              <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                snap.source === 'first_contact'
                                  ? 'bg-blue-500/15 text-blue-400'
                                  : snap.source === 'pre_appearance'
                                  ? 'bg-yellow-500/15 text-yellow-400'
                                  : snap.source === 'post_appearance'
                                  ? 'bg-green-500/15 text-green-400'
                                  : 'bg-[var(--border)] text-[var(--text-secondary)]'
                              }`}>
                                {snap.source.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-[var(--text-secondary)]">{snap.showName || '\u2014'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
          <ActivityFeed activities={guest.history} />
        )}

        {/* Appearances */}
        {activeTab === 'appearances' && (
          <div className="space-y-0 divide-y divide-[var(--border)]">
            {guest.appearances.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                No appearances yet.
              </p>
            ) : (
              guest.appearances.map((app) => (
                <div key={app.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {formatDate(app.date)}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: app.showColor }}
                      />
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {app.showName}
                      </span>
                      {app.quickRating && (
                        <span className="text-base" title={app.quickRating}>
                          {RATING_EMOJI[app.quickRating]}
                        </span>
                      )}
                    </div>
                    {app.tags.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {app.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Invites */}
        {activeTab === 'invites' && (
          <div className="space-y-0 divide-y divide-[var(--border)]">
            {guest.invites.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                No invites sent yet.
              </p>
            ) : (
              guest.invites.map((inv) => (
                <div key={inv.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="shrink-0">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {formatDate(inv.sentAt)}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text-primary)]">{inv.showName}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      via {CHANNEL_LABELS[inv.channel] || inv.channel} &middot; Sent by{' '}
                      {inv.sentBy}
                    </p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))
            )}
          </div>
        )}

        {/* Conversations */}
        {activeTab === 'conversations' && (
          <div className="space-y-6">
            {/* Communication Style */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="mb-3 flex items-center gap-2 text-[var(--text-secondary)]">
                <MessageSquare className="h-4 w-4" />
                <h3 className="text-xs font-medium uppercase tracking-wider">Communication Style</h3>
              </div>
              <textarea
                value={guest.communicationStyle || ''}
                onChange={(e) =>
                  setGuest((prev) =>
                    prev ? { ...prev, communicationStyle: e.target.value || null, updatedAt: new Date() } : prev
                  )
                }
                placeholder="Add notes about how this guest prefers to communicate..."
                rows={3}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
              />
            </div>

            {/* Conversation Timeline */}
            <div>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                Conversation History
              </h3>
              {(!guest.conversationHistory || guest.conversationHistory.length === 0) ? (
                <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                  No conversation history yet.
                </p>
              ) : (
                <div className="space-y-0 divide-y divide-[var(--border)]">
                  {[...guest.conversationHistory]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((entry) => (
                      <div key={entry.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                        {/* Direction indicator */}
                        <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          entry.direction === 'outbound'
                            ? 'bg-[#0E61FC]/15'
                            : 'bg-[#22c55e]/15'
                        }`}>
                          {entry.direction === 'outbound' ? (
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#0E61FC]" />
                          ) : (
                            <ArrowDownLeft className="h-3.5 w-3.5 text-[#22c55e]" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          {/* Meta row */}
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs text-[var(--text-tertiary)]">{formatDate(entry.date)}</span>
                            <span className="text-xs text-[var(--text-secondary)]">From: {entry.fromAccount}</span>
                            <span className="text-xs text-[var(--text-secondary)]">by {entry.sentBy}</span>
                            <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-medium ${
                              CHANNEL_BADGE_COLORS[entry.channel] || 'bg-[var(--border)] text-[var(--text-secondary)]'
                            }`}>
                              {CHANNEL_LABELS[entry.channel] || entry.channel}
                            </span>
                          </div>

                          {/* Message preview */}
                          <p className="text-sm text-[var(--text-tertiary)] leading-relaxed line-clamp-3">
                            {entry.messagePreview}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── Flag Guest Modal ──────────────────────────────────────────── */}
      {showFlagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowFlagModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Flag Guest</h2>
              <button
                onClick={() => setShowFlagModal(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-[var(--text-tertiary)]">
              Set a flag level for {guest.name}. Red flags and blacklisted guests require a reason.
            </p>

            {/* Flag type radio buttons */}
            <div className="mb-4 space-y-2">
              {([
                { value: 'none' as const, label: 'No Flag', desc: 'Guest is in good standing', color: 'text-green-400' },
                { value: 'caution' as const, label: 'Caution', desc: 'Monitor on next appearance', color: 'text-yellow-400' },
                { value: 'red_flag' as const, label: 'Red Flag', desc: 'Serious concern — requires approval to book', color: 'text-orange-400' },
                { value: 'blacklisted' as const, label: 'Blacklisted', desc: 'Permanently banned from all shows', color: 'text-red-400' },
              ]).map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    flagForm.flag === opt.value
                      ? 'border-[#0E61FC] bg-[#0E61FC]/5'
                      : 'border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--border)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="flagType"
                    value={opt.value}
                    checked={flagForm.flag === opt.value}
                    onChange={() => setFlagForm((f) => ({ ...f, flag: opt.value }))}
                    className="mt-0.5 h-4 w-4 border-[var(--border)] bg-[var(--bg-secondary)] text-[#0E61FC] focus:ring-[#0E61FC] focus:ring-offset-0"
                  />
                  <div>
                    <p className={`text-sm font-medium ${opt.color}`}>{opt.label}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Reason textarea */}
            <div className="mb-6">
              <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                Reason {flagNeedsReason && <span className="text-red-400">*</span>}
              </label>
              <textarea
                value={flagForm.reason}
                onChange={(e) => setFlagForm((f) => ({ ...f, reason: e.target.value }))}
                placeholder={flagNeedsReason ? 'Reason is required...' : 'Optional reason...'}
                rows={3}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowFlagModal(false)}
                className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setGuest((prev) =>
                    prev
                      ? {
                          ...prev,
                          flag: flagForm.flag,
                          flagReason: flagForm.reason.trim() || null,
                          flaggedBy: flagForm.flag !== 'none' ? 'You' : null,
                          flaggedAt: flagForm.flag !== 'none' ? new Date() : null,
                          updatedAt: new Date(),
                        }
                      : prev
                  );
                  setShowFlagModal(false);
                }}
                disabled={!canSaveFlag}
                className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Flag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Edit Guest Modal ────────────────────────────────────────────── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEditModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Edit Guest</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                />
              </div>

              {/* X Handle */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  X Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-secondary)]">@</span>
                  <input
                    type="text"
                    value={editForm.xHandle}
                    onChange={(e) => setEditForm((f) => ({ ...f, xHandle: e.target.value.replace('@', '') }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] py-2 pl-7 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Phone</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Instagram + LinkedIn */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Instagram Handle</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-secondary)]">@</span>
                    <input
                      type="text"
                      value={editForm.instagramHandle}
                      onChange={(e) => setEditForm((f) => ({ ...f, instagramHandle: e.target.value.replace('@', '') }))}
                      placeholder="handle"
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] py-2 pl-7 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">LinkedIn URL</label>
                  <input
                    type="url"
                    value={editForm.linkedinUrl}
                    onChange={(e) => setEditForm((f) => ({ ...f, linkedinUrl: e.target.value }))}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Region + Timezone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Region</label>
                  <select
                    value={editForm.region}
                    onChange={(e) => setEditForm((f) => ({ ...f, region: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    <option value="">Select region...</option>
                    {REGION_OPTIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Timezone</label>
                  <select
                    value={editForm.timezone}
                    onChange={(e) => setEditForm((f) => ({ ...f, timezone: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    <option value="">Select timezone...</option>
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz.value} value={tz.value}>{tz.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={2}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Category Tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Category Tags</label>
                <TagInput
                  tags={editForm.categoryTags}
                  onChange={(tags) => setEditForm((f) => ({ ...f, categoryTags: tags }))}
                  suggestions={CATEGORY_SUGGESTIONS}
                  placeholder="Add tags..."
                />
              </div>

              {/* Temperature Tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Temperature Tags</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(TEMPERATURE_TAG_CONFIG) as TemperatureTag[]).map((tag) => {
                    const cfg = TEMPERATURE_TAG_CONFIG[tag];
                    const isActive = editForm.temperatureTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleEditTemperatureTag(tag)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                          isActive
                            ? `${cfg.bg} ${cfg.color}`
                            : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)]'
                        }`}
                      >
                        <span>{cfg.emoji}</span>
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Partnership Potential */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Partnership Potential</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(PARTNERSHIP_CONFIG) as Exclude<PartnershipPotential, 'none'>[]).map((p) => {
                    const cfg = PARTNERSHIP_CONFIG[p];
                    const isActive = editForm.partnershipPotential.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => toggleEditPartnership(p)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                          isActive
                            ? `${cfg.bg} ${cfg.color}`
                            : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border)]'
                        }`}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Partnership Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Partnership Notes</label>
                <textarea
                  value={editForm.partnershipNotes}
                  onChange={(e) => setEditForm((f) => ({ ...f, partnershipNotes: e.target.value }))}
                  rows={2}
                  placeholder="Notes about potential partnerships..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Content Type Fit */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Content Type Fit</label>
                <div className="flex flex-wrap gap-2">
                  {['spaces', 'livestream', 'recording'].map((type) => (
                    <label key={type} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.contentTypeFit.includes(type)}
                        onChange={() => toggleEditContentType(type)}
                        className="h-3.5 w-3.5 rounded border-[var(--border)] bg-[var(--bg-secondary)] text-[#0E61FC] focus:ring-[#0E61FC] focus:ring-offset-0"
                      />
                      <span className="text-sm capitalize text-[var(--text-tertiary)]">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Source */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Source</label>
                <select
                  value={editForm.source}
                  onChange={(e) => setEditForm((f) => ({ ...f, source: e.target.value as GuestSource | '' }))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                >
                  <option value="">Select source...</option>
                  {SOURCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Communication Style */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Communication Style</label>
                <textarea
                  value={editForm.communicationStyle}
                  onChange={(e) => setEditForm((f) => ({ ...f, communicationStyle: e.target.value }))}
                  rows={2}
                  placeholder="How this guest prefers to communicate..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
                  rows={2}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setGuest(prev => prev ? ({
                    ...prev,
                    name: editForm.name,
                    xHandle: editForm.xHandle || null,
                    email: editForm.email || null,
                    phone: editForm.phone || null,
                    bio: editForm.bio || null,
                    categoryTags: editForm.categoryTags,
                    contentTypeFit: editForm.contentTypeFit as ShowFormat[],
                    source: (editForm.source || prev.source) as GuestSource,
                    notes: editForm.notes || null,
                    region: editForm.region || null,
                    timezone: editForm.timezone || null,
                    temperatureTags: editForm.temperatureTags,
                    partnershipPotential: editForm.partnershipPotential.length > 0 ? editForm.partnershipPotential : ['none'],
                    partnershipNotes: editForm.partnershipNotes || null,
                    instagramHandle: editForm.instagramHandle || null,
                    linkedinUrl: editForm.linkedinUrl || null,
                    communicationStyle: editForm.communicationStyle || null,
                    updatedAt: new Date(),
                  }) : prev);
                  setShowEditModal(false);
                }}
                disabled={!editForm.name.trim()}
                className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Pause Guest Modal ───────────────────────────────────────────── */}
      {showPauseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowPauseModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Pause Guest</h2>
              <button
                onClick={() => setShowPauseModal(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-[var(--text-tertiary)]">
              Pausing {guest.name} will exclude them from invite suggestions for the selected duration.
            </p>

            {/* Duration */}
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                Duration
              </label>
              <div className="flex gap-3">
                {(['30', '60', '90'] as const).map((days) => (
                  <label
                    key={days}
                    className={`flex-1 cursor-pointer rounded-lg border px-4 py-3 text-center text-sm font-medium transition-colors ${
                      pauseDuration === days
                        ? 'border-[#0E61FC] bg-[#0E61FC]/10 text-[#0E61FC]'
                        : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-tertiary)] hover:border-[var(--border)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pauseDuration"
                      value={days}
                      checked={pauseDuration === days}
                      onChange={() => setPauseDuration(days)}
                      className="sr-only"
                    />
                    {days} days
                  </label>
                ))}
              </div>
            </div>

            {/* Reason */}
            <div className="mb-6">
              <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                Reason (optional)
              </label>
              <textarea
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                placeholder="Why are you pausing this guest?"
                rows={3}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowPauseModal(false)}
                className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const pauseDate = new Date();
                  pauseDate.setDate(pauseDate.getDate() + parseInt(pauseDuration, 10));
                  setGuest(prev => prev ? ({
                    ...prev,
                    lifecycleStage: 'paused' as LifecycleStage,
                    pauseUntil: pauseDate,
                    pauseReason: pauseReason || null,
                  }) : prev);
                  setShowPauseModal(false);
                  setPauseReason('');
                }}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
              >
                Pause Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
