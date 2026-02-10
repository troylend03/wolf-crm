'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, Users, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import { TagInput } from '@/components/shared/tag-input';
import { EmptyState } from '@/components/shared/empty-state';
import { GuestFiltersBar, DEFAULT_FILTERS, type GuestFilters } from '@/components/guests/guest-filters';
import { formatNumber, formatRelative } from '@/lib/utils';
import type { Guest, GuestSource, LifecycleStage } from '@/types';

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

    return result;
  }, [guests, search, filters]);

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
                <tr className="border-b border-[var(--border-subtle)] bg-[#0f0f0f]">
                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Guest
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
                  <th className="hidden md:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Stage
                  </th>
                  <th className="hidden md:table-cell px-4 py-3 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Quality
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
                      i % 2 === 0 ? 'bg-[var(--bg-secondary)]' : 'bg-[#0f0f0f]'
                    }`}
                  >
                    {/* Avatar + Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={guest.name} size="sm" />
                        <span className="font-medium text-[var(--text-primary)]">{guest.name}</span>
                      </div>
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
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[#0f0f0f] px-4 py-3">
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
