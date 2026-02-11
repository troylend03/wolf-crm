'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, Users, X, ChevronLeft, ChevronRight, ShieldOff, AlertTriangle, AlertCircle, Globe, MapPin, Eye, XCircle } from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import { TagInput } from '@/components/shared/tag-input';
import { EmptyState } from '@/components/shared/empty-state';
import { GuestFiltersBar, DEFAULT_FILTERS, type GuestFilters } from '@/components/guests/guest-filters';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { formatNumber, formatRelative, formatDate } from '@/lib/utils';
import type { Guest, GuestSource, LifecycleStage, PartnershipPotential } from '@/types';

// ─── Demo Data ────────────────────────────────────────────────────────────────

const DEMO_GUESTS: Guest[] = [
  {
    id: '1', name: 'Dan Niles', xHandle: 'danniles', email: 'dan@satorifund.com', phone: null,
    bio: 'Founder & Portfolio Manager at Satori Fund. Regular CNBC contributor.',
    profileImageUrl: null, followerCount: 385000, categoryTags: ['analyst', 'macro', 'stocks'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['mon', 'tue', 'wed', 'thu'],
    availabilityNotes: null, frequency: 'weekly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 8.5,
    responseRate: 85, totalAppearances: 12, lastAppearanceDate: new Date('2025-01-28'),
    lastContactedDate: new Date('2025-02-01'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-06-15'), updatedAt: new Date('2025-02-01'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['affiliate'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-06-15'), count: 340000, source: 'first_contact' },
      { date: new Date('2025-01-28'), count: 385000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 340000,
    appearancesLast30Days: 2, appearancesLast60Days: 4, appearancesLast90Days: 5,
    daysSinceLastAppearance: 13, isRotationCandidate: false,
    instagramHandle: 'danniles_official', linkedinUrl: 'https://linkedin.com/in/danniles',
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '2', name: 'Scott Melker', xHandle: 'scottmelker', email: 'scott@thewolfofallstreets.io', phone: null,
    bio: 'The Wolf of All Streets. Crypto trader, investor, podcaster.',
    profileImageUrl: null, followerCount: 950000, categoryTags: ['trader', 'crypto', 'bitcoin'],
    contentTypeFit: ['spaces', 'livestream', 'recording'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'biweekly', lifecycleStage: 'advocate',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 9.2,
    responseRate: 90, totalAppearances: 18, lastAppearanceDate: new Date('2025-02-03'),
    lastContactedDate: new Date('2025-02-04'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-03-10'), updatedAt: new Date('2025-02-04'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'professional'],
    partnershipPotential: ['collaborator'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-03-10'), count: 870000, source: 'first_contact' },
      { date: new Date('2025-02-03'), count: 950000, source: 'post_appearance', showName: 'Wolf Weekly' },
    ],
    followerCountAtFirstContact: 870000,
    appearancesLast30Days: 3, appearancesLast60Days: 5, appearancesLast90Days: 7,
    daysSinceLastAppearance: 7, isRotationCandidate: false,
    instagramHandle: 'scottmelker', linkedinUrl: 'https://linkedin.com/in/scottmelker',
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '3', name: 'Crypto Kaleo', xHandle: 'CryptoKaleo', email: null, phone: null,
    bio: 'Full-time crypto trader and chart analyst. Known for high-conviction altcoin calls.',
    profileImageUrl: null, followerCount: 620000, categoryTags: ['trader', 'crypto', 'bitcoin'],
    contentTypeFit: ['spaces'], availabilityDays: ['mon', 'wed', 'fri'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 7.8,
    responseRate: 65, totalAppearances: 6, lastAppearanceDate: new Date('2025-01-15'),
    lastContactedDate: new Date('2025-01-20'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-07-20'), updatedAt: new Date('2025-01-20'),
    region: 'US - West Coast', timezone: 'America/Los_Angeles',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-07-20'), count: 580000, source: 'first_contact' },
      { date: new Date('2025-01-15'), count: 620000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 580000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
    daysSinceLastAppearance: 26, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '4', name: 'Hsaka', xHandle: 'HsakaTrades', email: null, phone: null,
    bio: 'Derivatives trader. On-chain analysis and market structure.',
    profileImageUrl: null, followerCount: 410000, categoryTags: ['trader', 'crypto', 'options'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'appeared',
    pauseUntil: null, pauseReason: null, source: 'inbound', qualityScore: 8.0,
    responseRate: 70, totalAppearances: 4, lastAppearanceDate: new Date('2025-01-10'),
    lastContactedDate: new Date('2025-01-12'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-08-05'), updatedAt: new Date('2025-01-12'),
    region: 'Asia', timezone: 'Asia/Singapore',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Eva', lastInvitedFromAccount: '@USStockMarketN',
    followerSnapshots: [
      { date: new Date('2024-08-05'), count: 380000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 380000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
    daysSinceLastAppearance: 31, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '5', name: 'GCR', xHandle: 'GCRClassic', email: null, phone: null,
    bio: 'Legendary crypto trader. Known for contrarian macro calls.',
    profileImageUrl: null, followerCount: 310000, categoryTags: ['trader', 'crypto', 'macro'],
    contentTypeFit: ['spaces'], availabilityDays: ['wed'],
    availabilityNotes: 'Very selective', frequency: 'quarterly', lifecycleStage: 'prospect',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 9.5,
    responseRate: 20, totalAppearances: 1, lastAppearanceDate: new Date('2024-11-20'),
    lastContactedDate: new Date('2025-01-05'), dmsOpen: false, notes: 'Hard to book, very high value.',
    createdAt: new Date('2024-09-01'), updatedAt: new Date('2025-01-05'),
    region: 'US - West Coast', timezone: 'America/Los_Angeles',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'hard_to_schedule'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-09-01'), count: 295000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 295000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
    daysSinceLastAppearance: 82, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: 'Legendary trader, very selective. Worth persistent outreach.', spottedBy: 'Troy', spottedAt: new Date('2024-09-01'), spottedWhere: 'Late night crypto spaces',
  },
  {
    id: '6', name: 'Raoul Pal', xHandle: 'RaoulGMI', email: 'raoul@realvision.com', phone: null,
    bio: 'CEO of Real Vision. Former Goldman Sachs fund manager. Macro economist.',
    profileImageUrl: null, followerCount: 1020000, categoryTags: ['analyst', 'macro', 'crypto'],
    contentTypeFit: ['spaces', 'livestream', 'recording'], availabilityDays: ['mon', 'tue', 'wed'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'advocate',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 9.8,
    responseRate: 80, totalAppearances: 8, lastAppearanceDate: new Date('2025-01-25'),
    lastContactedDate: new Date('2025-01-30'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-04-01'), updatedAt: new Date('2025-01-30'),
    region: 'Europe - Western', timezone: 'Europe/Amsterdam',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'knowledgeable', 'professional'],
    partnershipPotential: ['collaborator', 'sponsor'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-04-01'), count: 920000, source: 'first_contact' },
      { date: new Date('2025-01-25'), count: 1020000, source: 'post_appearance', showName: 'Wolf Weekly' },
    ],
    followerCountAtFirstContact: 920000,
    appearancesLast30Days: 1, appearancesLast60Days: 3, appearancesLast90Days: 4,
    daysSinceLastAppearance: 16, isRotationCandidate: false,
    instagramHandle: 'raoulpal', linkedinUrl: 'https://linkedin.com/in/raoulpal',
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '7', name: 'Lyn Alden', xHandle: 'LynAldenContact', email: null, phone: null,
    bio: 'Founder of Lyn Alden Investment Strategy. Macro analyst and Bitcoin researcher.',
    profileImageUrl: null, followerCount: 540000, categoryTags: ['analyst', 'macro', 'bitcoin'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['thu', 'fri'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'inbound', qualityScore: 9.0,
    responseRate: 75, totalAppearances: 5, lastAppearanceDate: new Date('2025-01-08'),
    lastContactedDate: new Date('2025-01-15'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-05-12'), updatedAt: new Date('2025-01-15'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['affiliate'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-05-12'), count: 490000, source: 'first_contact' },
      { date: new Date('2025-01-08'), count: 540000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 490000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
    daysSinceLastAppearance: 33, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '8', name: 'Peter Schiff', xHandle: 'PeterSchiff', email: 'peter@schiffgold.com', phone: null,
    bio: 'CEO of Euro Pacific Capital. Vocal gold advocate and Bitcoin skeptic.',
    profileImageUrl: null, followerCount: 920000, categoryTags: ['analyst', 'macro', 'stocks'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['mon', 'wed'],
    availabilityNotes: null, frequency: 'quarterly', lifecycleStage: 'contacted',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 7.5,
    responseRate: 30, totalAppearances: 2, lastAppearanceDate: new Date('2024-10-15'),
    lastContactedDate: new Date('2025-01-28'), dmsOpen: false, notes: 'Prefers email contact.',
    createdAt: new Date('2024-06-20'), updatedAt: new Date('2025-01-28'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'caution', flagReason: 'Can be combative on-air — needs strong moderator', flaggedBy: 'Chelsea', flaggedAt: new Date('2024-11-02'),
    temperatureTags: ['unpredictable'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-06-20'), count: 890000, source: 'first_contact' },
      { date: new Date('2024-10-15'), count: 910000, source: 'post_appearance', showName: 'Wolf Debate' },
    ],
    followerCountAtFirstContact: 890000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
    daysSinceLastAppearance: 118, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '9', name: 'Jim Bianco', xHandle: 'biaboratory', email: null, phone: null,
    bio: 'President of Bianco Research. Fixed income and macro data expert.',
    profileImageUrl: null, followerCount: 280000, categoryTags: ['analyst', 'macro'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'responded',
    pauseUntil: null, pauseReason: null, source: 'conference', qualityScore: 8.2,
    responseRate: 60, totalAppearances: 3, lastAppearanceDate: new Date('2024-12-20'),
    lastContactedDate: new Date('2025-01-18'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-07-10'), updatedAt: new Date('2025-01-18'),
    region: 'US - Central', timezone: 'America/Chicago',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['client'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@USStockMarketN',
    followerSnapshots: [
      { date: new Date('2024-07-10'), count: 260000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 260000,
    appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
    daysSinceLastAppearance: 52, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '10', name: 'Zack Guzman', xHandle: 'zaboratory', email: 'zack@coinage.media', phone: null,
    bio: 'Co-founder of Coinage Media. Former Yahoo Finance anchor.',
    profileImageUrl: null, followerCount: 125000, categoryTags: ['reporter', 'crypto'],
    contentTypeFit: ['spaces', 'livestream', 'recording'], availabilityDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
    availabilityNotes: null, frequency: 'weekly', lifecycleStage: 'advocate',
    pauseUntil: null, pauseReason: null, source: 'conference', qualityScore: 8.0,
    responseRate: 95, totalAppearances: 15, lastAppearanceDate: new Date('2025-02-02'),
    lastContactedDate: new Date('2025-02-03'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-02-15'), updatedAt: new Date('2025-02-03'),
    region: 'US - West Coast', timezone: 'America/Los_Angeles',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'professional'],
    partnershipPotential: ['collaborator', 'street_team'], partnershipNotes: null,
    lastInvitedBy: 'Eva', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-02-15'), count: 105000, source: 'first_contact' },
      { date: new Date('2025-02-02'), count: 125000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 105000,
    appearancesLast30Days: 3, appearancesLast60Days: 6, appearancesLast90Days: 8,
    daysSinceLastAppearance: 8, isRotationCandidate: false,
    instagramHandle: 'zackguzman', linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '11', name: 'Kate Rooney', xHandle: 'katerooney', email: null, phone: null,
    bio: 'CNBC crypto and fintech reporter.',
    profileImageUrl: null, followerCount: 89000, categoryTags: ['reporter', 'crypto'],
    contentTypeFit: ['recording'], availabilityDays: ['fri'],
    availabilityNotes: 'Only on weekends/off hours', frequency: 'quarterly', lifecycleStage: 'prospect',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 7.0,
    responseRate: 25, totalAppearances: 0, lastAppearanceDate: null,
    lastContactedDate: new Date('2025-01-10'), dmsOpen: false, notes: null,
    createdAt: new Date('2024-10-01'), updatedAt: new Date('2025-01-10'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['professional'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-10-01'), count: 85000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 85000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
    daysSinceLastAppearance: null, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: 'CNBC reporter, great for credibility. Exploring off-hours availability.', spottedBy: 'Chelsea', spottedAt: new Date('2024-10-01'), spottedWhere: 'Bitcoin Miami conference',
  },
  {
    id: '12', name: 'Ran Neuner', xHandle: 'CryptoBanter', email: 'ran@cryptobanter.com', phone: null,
    bio: 'Founder of Crypto Banter. South African media entrepreneur.',
    profileImageUrl: null, followerCount: 780000, categoryTags: ['influencer', 'crypto', 'bitcoin'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['mon', 'wed', 'fri'],
    availabilityNotes: null, frequency: 'biweekly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 7.5,
    responseRate: 70, totalAppearances: 9, lastAppearanceDate: new Date('2025-01-20'),
    lastContactedDate: new Date('2025-01-22'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-04-15'), updatedAt: new Date('2025-01-22'),
    region: 'Africa', timezone: 'Africa/Johannesburg',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy'],
    partnershipPotential: ['collaborator'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-04-15'), count: 710000, source: 'first_contact' },
      { date: new Date('2025-01-20'), count: 780000, source: 'post_appearance', showName: 'Wolf Crypto Hour' },
    ],
    followerCountAtFirstContact: 710000,
    appearancesLast30Days: 1, appearancesLast60Days: 3, appearancesLast90Days: 4,
    daysSinceLastAppearance: 21, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '13', name: 'Layah Heilpern', xHandle: 'LayahHeilpern', email: null, phone: null,
    bio: 'Bitcoin author and media personality. Host of multiple crypto shows.',
    profileImageUrl: null, followerCount: 420000, categoryTags: ['influencer', 'bitcoin', 'crypto'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'appeared',
    pauseUntil: null, pauseReason: null, source: 'inbound', qualityScore: 6.8,
    responseRate: 80, totalAppearances: 3, lastAppearanceDate: new Date('2025-01-05'),
    lastContactedDate: new Date('2025-01-10'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-08-20'), updatedAt: new Date('2025-01-10'),
    region: 'Europe - UK', timezone: 'Europe/London',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy'],
    partnershipPotential: ['street_team'], partnershipNotes: null,
    lastInvitedBy: 'Eva', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-08-20'), count: 390000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 390000,
    appearancesLast30Days: 1, appearancesLast60Days: 1, appearancesLast90Days: 2,
    daysSinceLastAppearance: 36, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '14', name: 'Mario Nawfal', xHandle: 'MarioNawfal', email: null, phone: null,
    bio: 'Entrepreneur. Largest X Spaces host. Roundtable & breaking news.',
    profileImageUrl: null, followerCount: 1350000, categoryTags: ['influencer', 'crypto', 'macro'],
    contentTypeFit: ['spaces'], availabilityDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    availabilityNotes: 'Runs spaces daily', frequency: 'weekly', lifecycleStage: 'advocate',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 7.2,
    responseRate: 90, totalAppearances: 20, lastAppearanceDate: new Date('2025-02-04'),
    lastContactedDate: new Date('2025-02-04'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-01-10'), updatedAt: new Date('2025-02-04'),
    region: 'Europe - Western', timezone: 'Europe/Amsterdam',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'unpredictable'],
    partnershipPotential: ['collaborator'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-01-10'), count: 1100000, source: 'first_contact' },
      { date: new Date('2025-02-04'), count: 1350000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 1100000,
    appearancesLast30Days: 4, appearancesLast60Days: 8, appearancesLast90Days: 10,
    daysSinceLastAppearance: 6, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '15', name: 'Credible Crypto', xHandle: 'CredibleCrypto', email: null, phone: null,
    bio: 'Full-time trader. Elliott Wave & technical analysis specialist.',
    profileImageUrl: null, followerCount: 390000, categoryTags: ['trader', 'crypto', 'bitcoin'],
    contentTypeFit: ['spaces'], availabilityDays: ['mon', 'wed'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 7.8,
    responseRate: 55, totalAppearances: 5, lastAppearanceDate: new Date('2025-01-12'),
    lastContactedDate: new Date('2025-01-14'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-06-01'), updatedAt: new Date('2025-01-14'),
    region: 'US - Central', timezone: 'America/Chicago',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable'],
    partnershipPotential: ['affiliate'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@USStockMarketN',
    followerSnapshots: [
      { date: new Date('2024-06-01'), count: 360000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 360000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
    daysSinceLastAppearance: 29, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '16', name: 'Altcoin Sherpa', xHandle: 'AltcoinSherpa', email: null, phone: null,
    bio: 'Crypto trader focused on altcoins. Chart patterns and swing trades.',
    profileImageUrl: null, followerCount: 215000, categoryTags: ['trader', 'crypto', 'defi'],
    contentTypeFit: ['spaces'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'appeared',
    pauseUntil: null, pauseReason: null, source: 'inbound', qualityScore: 7.0,
    responseRate: 50, totalAppearances: 2, lastAppearanceDate: new Date('2024-12-10'),
    lastContactedDate: new Date('2025-01-05'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-09-15'), updatedAt: new Date('2025-01-05'),
    region: 'US - West Coast', timezone: 'America/Los_Angeles',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Eva', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-09-15'), count: 200000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 200000,
    appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
    daysSinceLastAppearance: 62, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '17', name: 'Pentoshi', xHandle: 'Pentosh1', email: null, phone: null,
    bio: 'Crypto trader and investor. Long-term macro plays and altcoins.',
    profileImageUrl: null, followerCount: 680000, categoryTags: ['trader', 'crypto', 'bitcoin'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['wed', 'fri'],
    availabilityNotes: null, frequency: 'biweekly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 8.3,
    responseRate: 60, totalAppearances: 7, lastAppearanceDate: new Date('2025-01-18'),
    lastContactedDate: new Date('2025-01-20'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-05-01'), updatedAt: new Date('2025-01-20'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'knowledgeable'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-05-01'), count: 620000, source: 'first_contact' },
      { date: new Date('2025-01-18'), count: 680000, source: 'post_appearance', showName: 'Wolf Weekly' },
    ],
    followerCountAtFirstContact: 620000,
    appearancesLast30Days: 1, appearancesLast60Days: 3, appearancesLast90Days: 4,
    daysSinceLastAppearance: 23, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '18', name: 'Cobie', xHandle: 'coaboratory', email: null, phone: null,
    bio: 'Crypto OG. Former UpOnly host. Known for dry humor and sharp takes.',
    profileImageUrl: null, followerCount: 720000, categoryTags: ['trader', 'crypto', 'defi'],
    contentTypeFit: ['spaces'], availabilityDays: ['thu'],
    availabilityNotes: 'Rarely accepts', frequency: 'quarterly', lifecycleStage: 'prospect',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 9.0,
    responseRate: 10, totalAppearances: 1, lastAppearanceDate: new Date('2024-09-05'),
    lastContactedDate: new Date('2024-12-15'), dmsOpen: false, notes: 'Whale. Very selective about appearances.',
    createdAt: new Date('2024-07-01'), updatedAt: new Date('2024-12-15'),
    region: 'Australia', timezone: 'Australia/Sydney',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['great_energy', 'hard_to_schedule'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-07-01'), count: 700000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 700000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
    daysSinceLastAppearance: 158, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: 'Huge following, rarely does shows. Keep monitoring for openings.', spottedBy: 'Ryan', spottedAt: new Date('2024-07-01'), spottedWhere: 'UpOnly alumni spaces',
  },
  {
    id: '19', name: 'ZachXBT', xHandle: 'zachxbt', email: null, phone: null,
    bio: 'On-chain sleuth. Investigates crypto fraud and scams.',
    profileImageUrl: null, followerCount: 510000, categoryTags: ['crypto', 'defi'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['mon', 'fri'],
    availabilityNotes: null, frequency: 'quarterly', lifecycleStage: 'contacted',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 8.8,
    responseRate: 35, totalAppearances: 1, lastAppearanceDate: new Date('2024-10-22'),
    lastContactedDate: new Date('2025-01-25'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-08-10'), updatedAt: new Date('2025-01-25'),
    region: 'Europe - Western', timezone: 'Europe/Paris',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-08-10'), count: 470000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 470000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 0,
    daysSinceLastAppearance: 111, isRotationCandidate: true,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '20', name: 'Darius Dale', xHandle: '42aboratory', email: 'darius@42macro.com', phone: null,
    bio: 'Founder of 42 Macro. Former Bridgewater. Risk management frameworks.',
    profileImageUrl: null, followerCount: 165000, categoryTags: ['analyst', 'macro'],
    contentTypeFit: ['spaces', 'livestream', 'recording'], availabilityDays: ['mon', 'tue', 'wed'],
    availabilityNotes: null, frequency: 'biweekly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 9.0,
    responseRate: 85, totalAppearances: 10, lastAppearanceDate: new Date('2025-01-30'),
    lastContactedDate: new Date('2025-02-01'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-03-20'), updatedAt: new Date('2025-02-01'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['client', 'affiliate'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@USStockMarketN',
    followerSnapshots: [
      { date: new Date('2024-03-20'), count: 140000, source: 'first_contact' },
      { date: new Date('2025-01-30'), count: 165000, source: 'post_appearance', showName: 'Wolf Macro' },
    ],
    followerCountAtFirstContact: 140000,
    appearancesLast30Days: 2, appearancesLast60Days: 4, appearancesLast90Days: 5,
    daysSinceLastAppearance: 11, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: 'https://linkedin.com/in/dariusdale',
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '21', name: 'Luke Gromen', xHandle: 'LukeGromen', email: null, phone: null,
    bio: 'Founder of FFTT. Dollar liquidity, fiscal dominance, gold and BTC.',
    profileImageUrl: null, followerCount: 195000, categoryTags: ['analyst', 'macro', 'bitcoin'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['tue', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'referral', qualityScore: 8.7,
    responseRate: 75, totalAppearances: 6, lastAppearanceDate: new Date('2025-01-22'),
    lastContactedDate: new Date('2025-01-25'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-04-10'), updatedAt: new Date('2025-01-25'),
    region: 'US - Central', timezone: 'America/Chicago',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Evan', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-04-10'), count: 170000, source: 'first_contact' },
      { date: new Date('2025-01-22'), count: 195000, source: 'post_appearance', showName: 'Wolf Daily' },
    ],
    followerCountAtFirstContact: 170000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 3,
    daysSinceLastAppearance: 19, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '22', name: 'Jeff Snider', xHandle: 'JeffSnider_AIP', email: null, phone: null,
    bio: 'Eurodollar system expert. Head of Global Research at Alhambra Investments.',
    profileImageUrl: null, followerCount: 110000, categoryTags: ['analyst', 'macro'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['wed', 'fri'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'appeared',
    pauseUntil: null, pauseReason: null, source: 'inbound', qualityScore: 8.5,
    responseRate: 70, totalAppearances: 3, lastAppearanceDate: new Date('2024-12-18'),
    lastContactedDate: new Date('2025-01-08'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-09-20'), updatedAt: new Date('2025-01-08'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'professional'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@USStockMarketN',
    followerSnapshots: [
      { date: new Date('2024-09-20'), count: 100000, source: 'first_contact' },
    ],
    followerCountAtFirstContact: 100000,
    appearancesLast30Days: 0, appearancesLast60Days: 1, appearancesLast90Days: 2,
    daysSinceLastAppearance: 54, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '23', name: 'Willy Woo', xHandle: 'woonomic', email: null, phone: null,
    bio: 'On-chain analyst and Bitcoin researcher. Created NVT ratio.',
    profileImageUrl: null, followerCount: 970000, categoryTags: ['analyst', 'bitcoin', 'crypto'],
    contentTypeFit: ['spaces', 'recording'], availabilityDays: ['mon', 'thu'],
    availabilityNotes: null, frequency: 'monthly', lifecycleStage: 'retained',
    pauseUntil: null, pauseReason: null, source: 'dm', qualityScore: 8.8,
    responseRate: 60, totalAppearances: 4, lastAppearanceDate: new Date('2025-01-14'),
    lastContactedDate: new Date('2025-01-16'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-05-20'), updatedAt: new Date('2025-01-16'),
    region: 'Australia', timezone: 'Australia/Sydney',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable'],
    partnershipPotential: ['affiliate'], partnershipNotes: null,
    lastInvitedBy: 'Chelsea', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-05-20'), count: 920000, source: 'first_contact' },
      { date: new Date('2025-01-14'), count: 970000, source: 'post_appearance', showName: 'Wolf Crypto Hour' },
    ],
    followerCountAtFirstContact: 920000,
    appearancesLast30Days: 1, appearancesLast60Days: 2, appearancesLast90Days: 2,
    daysSinceLastAppearance: 27, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '24', name: 'Gareth Soloway', xHandle: 'GarethSoloway', email: null, phone: null,
    bio: 'Chief Market Strategist at InTheMoneyStocks. Technical analysis expert.',
    profileImageUrl: null, followerCount: 350000, categoryTags: ['trader', 'stocks', 'crypto'],
    contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
    availabilityNotes: null, frequency: 'weekly', lifecycleStage: 'advocate',
    pauseUntil: null, pauseReason: null, source: 'conference', qualityScore: 7.8,
    responseRate: 90, totalAppearances: 14, lastAppearanceDate: new Date('2025-02-01'),
    lastContactedDate: new Date('2025-02-02'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-02-01'), updatedAt: new Date('2025-02-02'),
    region: 'US - East Coast', timezone: 'America/New_York',
    flag: 'red_flag', flagReason: 'Promoted competitor show on-air during last appearance', flaggedBy: 'Evan', flaggedAt: new Date('2025-02-01'),
    temperatureTags: ['great_energy', 'unpredictable'],
    partnershipPotential: ['street_team'], partnershipNotes: null,
    lastInvitedBy: 'Eva', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-02-01'), count: 280000, source: 'first_contact' },
      { date: new Date('2025-02-01'), count: 350000, source: 'post_appearance', showName: 'Wolf Daily' },
      { date: new Date('2025-02-05'), count: 352000, source: 'periodic' },
    ],
    followerCountAtFirstContact: 280000,
    appearancesLast30Days: 3, appearancesLast60Days: 5, appearancesLast90Days: 7,
    daysSinceLastAppearance: 9, isRotationCandidate: false,
    instagramHandle: 'garethsoloway', linkedinUrl: 'https://linkedin.com/in/garethsoloway',
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
  {
    id: '25', name: 'Tone Vays', xHandle: 'ToneVays', email: 'tone@tonevays.com', phone: null,
    bio: 'Bitcoin trader, derivatives expert. Former VP at JP Morgan.',
    profileImageUrl: null, followerCount: 155000, categoryTags: ['trader', 'bitcoin', 'options'],
    contentTypeFit: ['spaces', 'livestream', 'recording'], availabilityDays: ['tue', 'thu', 'fri'],
    availabilityNotes: null, frequency: 'biweekly', lifecycleStage: 'paused',
    pauseUntil: new Date('2025-03-15'), pauseReason: 'Traveling for conference circuit Q1',
    source: 'conference', qualityScore: 7.2,
    responseRate: 65, totalAppearances: 8, lastAppearanceDate: new Date('2024-12-05'),
    lastContactedDate: new Date('2025-01-02'), dmsOpen: true, notes: null,
    createdAt: new Date('2024-03-05'), updatedAt: new Date('2025-01-02'),
    region: 'Europe - Eastern', timezone: 'Europe/Warsaw',
    flag: 'none', flagReason: null, flaggedBy: null, flaggedAt: null,
    temperatureTags: ['knowledgeable', 'hard_to_schedule'],
    partnershipPotential: ['none'], partnershipNotes: null,
    lastInvitedBy: 'Troy', lastInvitedFromAccount: '@WolfFinancial',
    followerSnapshots: [
      { date: new Date('2024-03-05'), count: 145000, source: 'first_contact' },
      { date: new Date('2024-12-05'), count: 155000, source: 'post_appearance', showName: 'Wolf Weekly' },
    ],
    followerCountAtFirstContact: 145000,
    appearancesLast30Days: 0, appearancesLast60Days: 0, appearancesLast90Days: 1,
    daysSinceLastAppearance: 67, isRotationCandidate: false,
    instagramHandle: null, linkedinUrl: null,
    communicationStyle: null, conversationHistory: [],
    watchlistNote: null, spottedBy: null, spottedAt: null, spottedWhere: null,
  },
];

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_SUGGESTIONS = [
  'trader', 'analyst', 'reporter', 'influencer', 'crypto',
  'macro', 'options', 'stocks', 'bitcoin', 'defi',
];

const SOURCE_OPTIONS: { value: GuestSource | ''; label: string }[] = [
  { value: '', label: 'Select source...' },
  { value: 'dm', label: 'DM' },
  { value: 'conference', label: 'Conference' },
  { value: 'drippy', label: 'Drippy' },
  { value: 'referral', label: 'Referral' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'qr_code', label: 'QR Code' },
];

const REGION_OPTIONS_MODAL = [
  { value: '', label: 'Select region...' },
  { value: 'US - East Coast', label: 'US - East Coast' },
  { value: 'US - West Coast', label: 'US - West Coast' },
  { value: 'US - Central', label: 'US - Central' },
  { value: 'Europe - UK', label: 'Europe - UK' },
  { value: 'Europe - Western', label: 'Europe - Western' },
  { value: 'Europe - Eastern', label: 'Europe - Eastern' },
  { value: 'Asia', label: 'Asia' },
  { value: 'Africa', label: 'Africa' },
  { value: 'Australia', label: 'Australia' },
];

const TIMEZONE_OPTIONS = [
  { value: '', label: 'Select timezone...' },
  { value: 'America/New_York', label: 'Eastern (ET)' },
  { value: 'America/Chicago', label: 'Central (CT)' },
  { value: 'America/Denver', label: 'Mountain (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific (PT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Europe/Amsterdam', label: 'Amsterdam (CET)' },
  { value: 'Europe/Warsaw', label: 'Warsaw (CET)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)' },
  { value: 'Africa/Johannesburg', label: 'Johannesburg (SAST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
];

const PER_PAGE = 50;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysSince(date: Date | null): number | null {
  if (!date) return null;
  return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
}

function qualityColor(score: number | null): string {
  if (score === null) return 'text-[var(--text-tertiary)]';
  if (score >= 8) return 'text-[#4ade80]';
  if (score >= 5) return 'text-[#fbbf24]';
  return 'text-[#f87171]';
}

function regionAbbrev(region: string | null): string {
  if (!region) return '\u2014';
  const map: Record<string, string> = {
    'US - East Coast': 'US-E',
    'US - West Coast': 'US-W',
    'US - Central': 'US-C',
    'Europe - UK': 'EUR-UK',
    'Europe - Western': 'EUR-W',
    'Europe - Eastern': 'EUR-E',
    'Asia': 'APAC',
    'Africa': 'AFR',
    'Australia': 'AUS',
  };
  return map[region] ?? region;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function GuestsPageWrapper() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="text-[var(--text-tertiary)]">Loading...</div></div>}>
      <GuestsPage />
    </Suspense>
  );
}

function GuestsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Tab
  type GuestTab = 'all' | 'watchlist';
  const [activeTab, setActiveTab] = useState<GuestTab>('all');

  // Search
  const [search, setSearch] = useState('');

  // Filters
  const [filters, setFilters] = useState<GuestFilters>(DEFAULT_FILTERS);

  // Pagination
  const [page, setPage] = useState(1);

  // Add Guest modal
  const showAddModal = searchParams.get('action') === 'new';
  const [addForm, setAddForm] = useState({
    name: '',
    xHandle: '',
    email: '',
    phone: '',
    bio: '',
    categoryTags: [] as string[],
    contentTypeFit: [] as string[],
    source: '' as GuestSource | '',
    notes: '',
    region: '',
    timezone: '',
  });

  // Guest list (in production this would be server state)
  const [guests, setGuests] = useState<Guest[]>(DEMO_GUESTS);

  // Filtering logic
  const filtered = useMemo(() => {
    let result = [...guests];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          (g.xHandle && g.xHandle.toLowerCase().includes(q)) ||
          (g.categoryTags && g.categoryTags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    // Category tags
    if (filters.categoryTags.length > 0) {
      result = result.filter(
        (g) =>
          g.categoryTags &&
          filters.categoryTags.some((ft) => g.categoryTags!.includes(ft))
      );
    }

    // Content type fit
    if (filters.contentTypeFit.length > 0) {
      result = result.filter(
        (g) =>
          g.contentTypeFit &&
          filters.contentTypeFit.some((ft) => (g.contentTypeFit as string[]).includes(ft))
      );
    }

    // Lifecycle stage
    if (filters.lifecycleStage !== 'all') {
      result = result.filter(
        (g) => g.lifecycleStage === filters.lifecycleStage
      );
    }

    // Quality score
    if (filters.qualityScoreMin !== null) {
      result = result.filter(
        (g) => g.qualityScore !== null && g.qualityScore >= filters.qualityScoreMin!
      );
    }

    // Last appearance
    if (filters.lastAppearance !== 'anytime') {
      if (filters.lastAppearance === 'never') {
        result = result.filter((g) => g.lastAppearanceDate === null);
      } else {
        const days = parseInt(filters.lastAppearance, 10);
        result = result.filter((g) => {
          const d = daysSince(g.lastAppearanceDate);
          return d === null || d >= days;
        });
      }
    }

    // Source
    if (filters.source !== 'all') {
      result = result.filter((g) => g.source === filters.source);
    }

    // Reinvite suggestions
    if (filters.reinviteSuggestions) {
      result = result.filter(
        (g) =>
          (g.lifecycleStage === 'retained' || g.lifecycleStage === 'advocate') &&
          daysSince(g.lastAppearanceDate) !== null &&
          daysSince(g.lastAppearanceDate)! > 30 &&
          g.qualityScore !== null &&
          g.qualityScore > 7
      );
    }

    // Flag filter
    if (filters.flag !== 'all') {
      if (filters.flag === 'flagged') {
        result = result.filter((g) => g.flag !== 'none');
      } else {
        result = result.filter((g) => g.flag === filters.flag);
      }
    }

    // Region filter
    if (filters.region !== 'all') {
      result = result.filter((g) => g.region === filters.region);
    }

    // Partnership potential
    if (filters.partnershipPotential !== 'all') {
      result = result.filter((g) =>
        g.partnershipPotential?.includes(filters.partnershipPotential as PartnershipPotential)
      );
    }

    // Rotation candidates
    if (filters.rotationCandidates) {
      result = result.filter(
        (g) =>
          g.flag !== 'blacklisted' &&
          g.lifecycleStage !== 'paused' &&
          (g.daysSinceLastAppearance ?? 0) >= 90 &&
          (g.qualityScore ?? 0) >= 7
      );
    }

    // Platform availability
    if (filters.platformAvailability !== 'all') {
      switch (filters.platformAvailability) {
        case 'has_x': result = result.filter(g => !!g.xHandle); break;
        case 'has_instagram': result = result.filter(g => !!g.instagramHandle); break;
        case 'has_linkedin': result = result.filter(g => !!g.linkedinUrl); break;
        case 'has_email': result = result.filter(g => !!g.email); break;
      }
    }

    return result;
  }, [guests, search, filters]);

  // Watchlist guests
  const watchlistGuests = useMemo(() =>
    guests.filter((g) => g.lifecycleStage === 'prospect' && !!g.watchlistNote),
  [guests]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  // Modal handlers
  const openAddModal = () => {
    router.push('/guests?action=new');
  };

  const closeAddModal = () => {
    router.push('/guests');
    setAddForm({
      name: '', xHandle: '', email: '', phone: '', bio: '',
      categoryTags: [], contentTypeFit: [], source: '', notes: '',
      region: '', timezone: '',
    });
  };

  const handleSaveGuest = () => {
    if (!addForm.name.trim()) return;

    const newGuest: Guest = {
      id: String(Date.now()),
      name: addForm.name.trim(),
      xHandle: addForm.xHandle.trim() || null,
      email: addForm.email.trim() || null,
      phone: addForm.phone.trim() || null,
      bio: addForm.bio.trim() || null,
      profileImageUrl: null,
      followerCount: null,
      categoryTags: addForm.categoryTags.length > 0 ? addForm.categoryTags : null,
      contentTypeFit: addForm.contentTypeFit.length > 0 ? addForm.contentTypeFit : null,
      availabilityDays: null,
      availabilityNotes: null,
      frequency: null,
      lifecycleStage: 'prospect' as LifecycleStage,
      pauseUntil: null,
      pauseReason: null,
      source: (addForm.source || null) as GuestSource | null,
      qualityScore: null,
      responseRate: null,
      totalAppearances: 0,
      lastAppearanceDate: null,
      lastContactedDate: null,
      dmsOpen: null,
      notes: addForm.notes.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      region: addForm.region || null,
      timezone: addForm.timezone || null,
      flag: 'none',
      flagReason: null,
      flaggedBy: null,
      flaggedAt: null,
      temperatureTags: [],
      partnershipPotential: ['none'],
      partnershipNotes: null,
      lastInvitedBy: null,
      lastInvitedFromAccount: null,
      followerSnapshots: [],
      followerCountAtFirstContact: null,
      appearancesLast30Days: 0,
      appearancesLast60Days: 0,
      appearancesLast90Days: 0,
      daysSinceLastAppearance: null,
      isRotationCandidate: false,
      instagramHandle: null,
      linkedinUrl: null,
      communicationStyle: null,
      conversationHistory: [],
      watchlistNote: null,
      spottedBy: null,
      spottedAt: null,
      spottedWhere: null,
    };

    setGuests((prev) => [newGuest, ...prev]);
    closeAddModal();
  };

  const toggleAddContentType = (type: string) => {
    setAddForm((prev) => ({
      ...prev,
      contentTypeFit: prev.contentTypeFit.includes(type)
        ? prev.contentTypeFit.filter((t) => t !== type)
        : [...prev.contentTypeFit, type],
    }));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Guest CRM
            <span className="ml-2 text-base font-normal text-[var(--text-tertiary)]">
              ({filtered.length})
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guests..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
            />
          </div>
          {/* Add Guest */}
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4]"
          >
            <Plus className="h-4 w-4" />
            Add Guest
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'all'
              ? 'bg-[#0E61FC] text-white'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          All Guests
          <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${
            activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-[var(--bg-hover)] text-[var(--text-tertiary)]'
          }`}>
            {filtered.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'watchlist'
              ? 'bg-[#0E61FC] text-white'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Watchlist
          <InfoTooltip text="People you're scouting but haven't invited yet. Add notes about why they'd be a good fit." />
          <span className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${
            activeTab === 'watchlist' ? 'bg-white/20 text-white' : 'bg-[var(--bg-hover)] text-[var(--text-tertiary)]'
          }`}>
            {watchlistGuests.length}
          </span>
        </button>
      </div>

      {activeTab === 'all' && (
        <>
          {/* Filters */}
          <GuestFiltersBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />

          {/* Table */}
          {paginated.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No guests found"
              description={
                search || filters !== DEFAULT_FILTERS
                  ? 'Try adjusting your search or filters.'
                  : 'Add your first guest to get started.'
              }
              action={
                !search
                  ? { label: 'Add Guest', onClick: openAddModal }
                  : undefined
              }
            />
          ) : (
            <div className="w-full overflow-hidden rounded-lg border border-[var(--border-subtle)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg)]">
                      <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Guest
                      </th>
                      <th className="hidden sm:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Flag
                      </th>
                      <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        X Handle
                      </th>
                      <th className="hidden md:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)] cursor-pointer select-none hover:text-[var(--text-secondary)]">
                        Followers
                      </th>
                      <th className="hidden lg:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Tags
                      </th>
                      <th className="hidden xl:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Region
                      </th>
                      <th className="hidden md:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        <div className="flex items-center gap-1">
                          <span>Stage</span>
                          <InfoTooltip text="Pipeline stage showing how engaged this guest is — from Prospect to Advocate." />
                        </div>
                      </th>
                      <th className="hidden md:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        <div className="flex items-center gap-1">
                          <span>Quality</span>
                          <InfoTooltip text="8+ = excellent. 6-7 = good. Below 6 = needs improvement." />
                        </div>
                      </th>
                      <th className="hidden lg:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Last Appeared
                      </th>
                      <th className="hidden lg:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                        Appearances
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((guest, i) => (
                      <tr
                        key={guest.id}
                        onClick={() => router.push(`/guests/${guest.id}`)}
                        className={`border-b border-[var(--border-subtle)] last:border-b-0 cursor-pointer transition-colors hover:bg-[var(--bg-hover)] ${
                          i % 2 === 0 ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg)]'
                        } ${guest.flag === 'blacklisted' ? 'border-l-2 border-l-[#f87171]' : ''}`}
                      >
                        {/* Avatar + Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={guest.name} size="sm" />
                            <span className="font-medium text-[var(--text-primary)]">{guest.name}</span>
                          </div>
                        </td>
                        {/* Flag */}
                        <td className="hidden sm:table-cell px-4 py-3">
                          {guest.flag === 'blacklisted' && (
                            <div className="group relative">
                              <ShieldOff className="h-4 w-4 text-[#f87171]" />
                              {guest.flagReason && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-48 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-xl">
                                  {guest.flagReason}
                                </div>
                              )}
                            </div>
                          )}
                          {guest.flag === 'red_flag' && (
                            <div className="group relative">
                              <AlertTriangle className="h-4 w-4 text-[#f97316]" />
                              {guest.flagReason && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-48 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-xl">
                                  {guest.flagReason}
                                </div>
                              )}
                            </div>
                          )}
                          {guest.flag === 'caution' && (
                            <div className="group relative">
                              <AlertCircle className="h-4 w-4 text-[#fbbf24]" />
                              {guest.flagReason && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-48 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] shadow-xl">
                                  {guest.flagReason}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        {/* X Handle */}
                        <td className="px-4 py-3 text-[#0E61FC]">
                          {guest.xHandle ? `@${guest.xHandle}` : '\u2014'}
                        </td>
                        {/* Followers */}
                        <td className="hidden md:table-cell px-4 py-3 text-[var(--text-secondary)]">
                          {guest.followerCount ? formatNumber(guest.followerCount) : '\u2014'}
                        </td>
                        {/* Tags */}
                        <td className="hidden lg:table-cell px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {guest.categoryTags?.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-[var(--bg-hover)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                              >
                                {tag}
                              </span>
                            ))}
                            {(guest.categoryTags?.length ?? 0) > 3 && (
                              <span className="rounded-md bg-[var(--bg-hover)] px-2 py-0.5 text-xs text-[var(--text-tertiary)]">
                                +{(guest.categoryTags?.length ?? 0) - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        {/* Region */}
                        <td className="hidden xl:table-cell px-4 py-3">
                          <span className="text-xs text-[var(--text-secondary)]">
                            {regionAbbrev(guest.region)}
                          </span>
                        </td>
                        {/* Stage */}
                        <td className="hidden md:table-cell px-4 py-3">
                          <StatusBadge status={guest.lifecycleStage} />
                        </td>
                        {/* Quality */}
                        <td className="hidden md:table-cell px-4 py-3">
                          <span className={`font-semibold ${qualityColor(guest.qualityScore)}`}>
                            {guest.qualityScore !== null ? guest.qualityScore.toFixed(1) : '\u2014'}
                          </span>
                        </td>
                        {/* Last Appeared */}
                        <td className="hidden lg:table-cell px-4 py-3 text-[var(--text-secondary)]">
                          {guest.lastAppearanceDate
                            ? formatRelative(guest.lastAppearanceDate)
                            : 'Never'}
                        </td>
                        {/* Appearances */}
                        <td className="hidden lg:table-cell px-4 py-3 text-[var(--text-secondary)]">
                          {guest.totalAppearances ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3">
                  <span className="text-sm text-[var(--text-tertiary)]">
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Watchlist View */}
      {activeTab === 'watchlist' && (
        <div>
          {watchlistGuests.length === 0 ? (
            <EmptyState
              icon={Eye}
              title="No watchlist guests"
              description="Add prospects with watchlist notes to track them here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {watchlistGuests.map((guest) => (
                <div
                  key={guest.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 transition-colors hover:border-[#0E61FC]/30"
                >
                  {/* Guest header */}
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar name={guest.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <button
                        onClick={() => router.push(`/guests/${guest.id}`)}
                        className="text-sm font-semibold text-[var(--text-primary)] hover:text-[#0E61FC] transition-colors"
                      >
                        {guest.name}
                      </button>
                      <div className="flex items-center gap-2">
                        {guest.xHandle && (
                          <span className="text-xs text-[#0E61FC]">@{guest.xHandle}</span>
                        )}
                        {guest.followerCount && (
                          <span className="text-xs text-[var(--text-tertiary)]">
                            {formatNumber(guest.followerCount)} followers
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Spotted info */}
                  {guest.spottedBy && (
                    <div className="mb-3 flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>
                        Spotted by <span className="text-[var(--text-secondary)]">{guest.spottedBy}</span>
                        {guest.spottedWhere && (
                          <> at <span className="text-[var(--text-secondary)]">{guest.spottedWhere}</span></>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Watchlist note */}
                  <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {guest.watchlistNote}
                  </p>

                  {/* Date added */}
                  {guest.spottedAt && (
                    <p className="mb-4 text-xs text-[var(--text-tertiary)]">
                      Added {formatDate(guest.spottedAt)}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setGuests((prev) =>
                          prev.map((g) =>
                            g.id === guest.id
                              ? { ...g, lifecycleStage: 'contacted', updatedAt: new Date() }
                              : g
                          )
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#22c55e]/10 px-3 py-1.5 text-xs font-medium text-[#22c55e] transition-colors hover:bg-[#22c55e]/20"
                    >
                      Promote to Contacted
                    </button>
                    <button
                      onClick={() => {
                        setGuests((prev) =>
                          prev.map((g) =>
                            g.id === guest.id
                              ? { ...g, watchlistNote: null, updatedAt: new Date() }
                              : g
                          )
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-secondary)]"
                    >
                      <XCircle className="h-3 w-3" />
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Add Guest Modal ─────────────────────────────────────────────── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeAddModal}
          />

          {/* Modal */}
          <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Add Guest</h2>
              <button
                onClick={closeAddModal}
                className="rounded-lg p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Name <span className="text-[#f87171]">*</span>
                </label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="Guest name"
                  autoFocus
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                />
              </div>

              {/* X Handle */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  X Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-tertiary)]">
                    @
                  </span>
                  <input
                    type="text"
                    value={addForm.xHandle}
                    onChange={(e) =>
                      setAddForm((f) => ({
                        ...f,
                        xHandle: e.target.value.replace('@', ''),
                      }))
                    }
                    placeholder="handle"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] py-2 pl-7 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Email + Phone row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={addForm.email}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="email@example.com"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={addForm.phone}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="+1 555 000 0000"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Region + Timezone row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Region
                  </label>
                  <select
                    value={addForm.region}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, region: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    {REGION_OPTIONS_MODAL.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Timezone
                  </label>
                  <select
                    value={addForm.timezone}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, timezone: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    {TIMEZONE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Bio
                </label>
                <textarea
                  value={addForm.bio}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, bio: e.target.value }))
                  }
                  placeholder="Short bio or description..."
                  rows={2}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Category Tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Category Tags
                </label>
                <TagInput
                  tags={addForm.categoryTags}
                  onChange={(tags) =>
                    setAddForm((f) => ({ ...f, categoryTags: tags }))
                  }
                  suggestions={CATEGORY_SUGGESTIONS}
                  placeholder="Add tags..."
                />
              </div>

              {/* Content Type Fit */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Content Type Fit
                </label>
                <div className="flex flex-wrap gap-2">
                  {['spaces', 'livestream', 'recording'].map((type) => (
                    <label
                      key={type}
                      className="inline-flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={addForm.contentTypeFit.includes(type)}
                        onChange={() => toggleAddContentType(type)}
                        className="h-3.5 w-3.5 rounded border-[var(--border)] bg-[var(--bg-hover)] text-[#0E61FC] focus:ring-[#0E61FC] focus:ring-offset-0"
                      />
                      <span className="text-sm capitalize text-[var(--text-secondary)]">
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Source */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Source
                </label>
                <select
                  value={addForm.source}
                  onChange={(e) =>
                    setAddForm((f) => ({
                      ...f,
                      source: e.target.value as GuestSource | '',
                    }))
                  }
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                >
                  {SOURCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Notes
                </label>
                <textarea
                  value={addForm.notes}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  placeholder="Internal notes..."
                  rows={2}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={closeAddModal}
                className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveGuest}
                disabled={!addForm.name.trim()}
                className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
