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
} from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import { TagInput } from '@/components/shared/tag-input';
import { ActivityFeed } from '@/components/guests/activity-feed';
import { formatNumber, formatDate, formatRelative } from '@/lib/utils';
import type { Guest, GuestSource, LifecycleStage, QuickRating, InviteStatus, InviteChannel, ShowFormat } from '@/types';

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
  const basicGuests: Record<string, { name: string; xHandle: string; followers: number; stage: LifecycleStage; score: number; tags: string[] }> = {
    '2': { name: 'Scott Melker', xHandle: 'scottmelker', followers: 950000, stage: 'advocate', score: 9.2, tags: ['trader', 'crypto', 'bitcoin'] },
    '3': { name: 'Crypto Kaleo', xHandle: 'CryptoKaleo', followers: 620000, stage: 'retained', score: 7.8, tags: ['trader', 'crypto', 'bitcoin'] },
    '4': { name: 'Hsaka', xHandle: 'HsakaTrades', followers: 410000, stage: 'appeared', score: 8.0, tags: ['trader', 'crypto', 'options'] },
    '5': { name: 'GCR', xHandle: 'GCRClassic', followers: 310000, stage: 'prospect', score: 9.5, tags: ['trader', 'crypto', 'macro'] },
    '6': { name: 'Raoul Pal', xHandle: 'RaoulGMI', followers: 1020000, stage: 'advocate', score: 9.8, tags: ['analyst', 'macro', 'crypto'] },
    '7': { name: 'Lyn Alden', xHandle: 'LynAldenContact', followers: 540000, stage: 'retained', score: 9.0, tags: ['analyst', 'macro', 'bitcoin'] },
    '8': { name: 'Peter Schiff', xHandle: 'PeterSchiff', followers: 920000, stage: 'contacted', score: 7.5, tags: ['analyst', 'macro', 'stocks'] },
    '9': { name: 'Jim Bianco', xHandle: 'biaboratory', followers: 280000, stage: 'responded', score: 8.2, tags: ['analyst', 'macro'] },
    '10': { name: 'Zack Guzman', xHandle: 'zaboratory', followers: 125000, stage: 'advocate', score: 8.0, tags: ['reporter', 'crypto'] },
    '11': { name: 'Kate Rooney', xHandle: 'katerooney', followers: 89000, stage: 'prospect', score: 7.0, tags: ['reporter', 'crypto'] },
    '12': { name: 'Ran Neuner', xHandle: 'CryptoBanter', followers: 780000, stage: 'retained', score: 7.5, tags: ['influencer', 'crypto', 'bitcoin'] },
    '13': { name: 'Layah Heilpern', xHandle: 'LayahHeilpern', followers: 420000, stage: 'appeared', score: 6.8, tags: ['influencer', 'bitcoin', 'crypto'] },
    '14': { name: 'Mario Nawfal', xHandle: 'MarioNawfal', followers: 1350000, stage: 'advocate', score: 7.2, tags: ['influencer', 'crypto', 'macro'] },
    '15': { name: 'Credible Crypto', xHandle: 'CredibleCrypto', followers: 390000, stage: 'retained', score: 7.8, tags: ['trader', 'crypto', 'bitcoin'] },
    '16': { name: 'Altcoin Sherpa', xHandle: 'AltcoinSherpa', followers: 215000, stage: 'appeared', score: 7.0, tags: ['trader', 'crypto', 'defi'] },
    '17': { name: 'Pentoshi', xHandle: 'Pentosh1', followers: 680000, stage: 'retained', score: 8.3, tags: ['trader', 'crypto', 'bitcoin'] },
    '18': { name: 'Cobie', xHandle: 'coaboratory', followers: 720000, stage: 'prospect', score: 9.0, tags: ['trader', 'crypto', 'defi'] },
    '19': { name: 'ZachXBT', xHandle: 'zachxbt', followers: 510000, stage: 'contacted', score: 8.8, tags: ['crypto', 'defi'] },
    '20': { name: 'Darius Dale', xHandle: '42aboratory', followers: 165000, stage: 'retained', score: 9.0, tags: ['analyst', 'macro'] },
    '21': { name: 'Luke Gromen', xHandle: 'LukeGromen', followers: 195000, stage: 'retained', score: 8.7, tags: ['analyst', 'macro', 'bitcoin'] },
    '22': { name: 'Jeff Snider', xHandle: 'JeffSnider_AIP', followers: 110000, stage: 'appeared', score: 8.5, tags: ['analyst', 'macro'] },
    '23': { name: 'Willy Woo', xHandle: 'woonomic', followers: 970000, stage: 'retained', score: 8.8, tags: ['analyst', 'bitcoin', 'crypto'] },
    '24': { name: 'Gareth Soloway', xHandle: 'GarethSoloway', followers: 350000, stage: 'advocate', score: 7.8, tags: ['trader', 'stocks', 'crypto'] },
    '25': { name: 'Tone Vays', xHandle: 'ToneVays', followers: 155000, stage: 'paused', score: 7.2, tags: ['trader', 'bitcoin', 'options'] },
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
};

const SOURCE_OPTIONS: { value: GuestSource; label: string }[] = [
  { value: 'dm', label: 'DM' },
  { value: 'conference', label: 'Conference' },
  { value: 'drippy', label: 'Drippy' },
  { value: 'referral', label: 'Referral' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'qr_code', label: 'QR Code' },
];

// ─── Component ────────────────────────────────────────────────────────────────

type TabKey = 'overview' | 'history' | 'appearances' | 'invites';

export default function GuestProfilePage() {
  const rawId = useParams().id;
  const guestId = Array.isArray(rawId) ? rawId[0] : (rawId ?? '');
  const router = useRouter();

  const initialGuest = getGuestData(guestId);
  const [guest, setGuest] = useState<DemoGuestFull | null>(initialGuest);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);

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
  });

  // Pause form
  const [pauseDuration, setPauseDuration] = useState<'30' | '60' | '90'>('30');
  const [pauseReason, setPauseReason] = useState('');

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
    });
    setShowEditModal(true);
  };

  const toggleEditContentType = (type: string) => {
    setEditForm((prev) => ({
      ...prev,
      contentTypeFit: prev.contentTypeFit.includes(type)
        ? prev.contentTypeFit.filter((t) => t !== type)
        : [...prev.contentTypeFit, type],
    }));
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'history', label: 'History' },
    { key: 'appearances', label: `Appearances (${guest.appearances.length})` },
    { key: 'invites', label: `Invites (${guest.invites.length})` },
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
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={guest.name} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">{guest.name}</h1>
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
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {guest.followerCount && (
                  <span className="text-sm text-[var(--text-secondary)]">
                    {formatNumber(guest.followerCount)} followers
                  </span>
                )}
                <StatusBadge status={guest.lifecycleStage} />
                {guest.qualityScore !== null && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-lg font-bold ${qualityColor(guest.qualityScore)} ${qualityBg(guest.qualityScore)}`}
                  >
                    <Star className="h-4 w-4" />
                    {guest.qualityScore.toFixed(1)}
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
              {tab.label}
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
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#71717a]">
                  Frequency Preference
                </h3>
                <span className="text-sm capitalize text-[#a1a1aa]">
                  {guest.frequency || '\u2014'}
                </span>
              </div>

              {/* Source */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#71717a]">
                  Source
                </h3>
                <span className="text-sm capitalize text-[#a1a1aa]">
                  {guest.source?.replace('_', ' ') || '\u2014'}
                </span>
              </div>

              {/* Response Rate */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#71717a]">
                  Response Rate
                </h3>
                <span className="text-sm text-[#a1a1aa]">
                  {guest.responseRate !== null ? `${guest.responseRate}%` : '\u2014'}
                </span>
              </div>

              {/* DMs Open */}
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#71717a]">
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
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-[#71717a]">
                  Notes
                </h3>
                <p className="text-sm leading-relaxed text-[#a1a1aa]">{guest.notes}</p>
              </div>
            )}

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-[#0a0a0a] border border-[#262626] p-4">
                <div className="flex items-center gap-2 text-[#71717a]">
                  <Calendar className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Appearances</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {guest.totalAppearances ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-[#0a0a0a] border border-[#262626] p-4">
                <div className="flex items-center gap-2 text-[#71717a]">
                  <Send className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Invites</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {guest.invites.length}
                </p>
              </div>
              <div className="rounded-lg bg-[#0a0a0a] border border-[#262626] p-4">
                <div className="flex items-center gap-2 text-[#71717a]">
                  <Clock className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Last Appeared</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">
                  {guest.lastAppearanceDate
                    ? formatRelative(guest.lastAppearanceDate)
                    : 'Never'}
                </p>
              </div>
              <div className="rounded-lg bg-[#0a0a0a] border border-[#262626] p-4">
                <div className="flex items-center gap-2 text-[#71717a]">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wider">Last Contacted</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-white">
                  {guest.lastContactedDate
                    ? formatRelative(guest.lastContactedDate)
                    : 'Never'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
          <ActivityFeed activities={guest.history} />
        )}

        {/* Appearances */}
        {activeTab === 'appearances' && (
          <div className="space-y-0 divide-y divide-[#262626]">
            {guest.appearances.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#71717a]">
                No appearances yet.
              </p>
            ) : (
              guest.appearances.map((app) => (
                <div key={app.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium text-white">
                      {formatDate(app.date)}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: app.showColor }}
                      />
                      <span className="text-sm font-medium text-white">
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
                            className="rounded bg-[#1a1a1a] px-1.5 py-0.5 text-[11px] text-[#71717a]"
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
          <div className="space-y-0 divide-y divide-[#262626]">
            {guest.invites.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#71717a]">
                No invites sent yet.
              </p>
            ) : (
              guest.invites.map((inv) => (
                <div key={inv.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="shrink-0">
                    <p className="text-sm font-medium text-white">
                      {formatDate(inv.sentAt)}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{inv.showName}</p>
                    <p className="mt-0.5 text-xs text-[#71717a]">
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
      </div>

      {/* ─── Edit Guest Modal ────────────────────────────────────────────── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEditModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#262626] bg-[#111111] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Edit Guest</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg p-1 text-[#71717a] transition-colors hover:bg-[#1a1a1a] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                />
              </div>

              {/* X Handle */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">
                  X Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#71717a]">@</span>
                  <input
                    type="text"
                    value={editForm.xHandle}
                    onChange={(e) => setEditForm((f) => ({ ...f, xHandle: e.target.value.replace('@', '') }))}
                    className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] py-2 pl-7 pr-3 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Phone</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={2}
                  className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Category Tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Category Tags</label>
                <TagInput
                  tags={editForm.categoryTags}
                  onChange={(tags) => setEditForm((f) => ({ ...f, categoryTags: tags }))}
                  suggestions={CATEGORY_SUGGESTIONS}
                  placeholder="Add tags..."
                />
              </div>

              {/* Content Type Fit */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Content Type Fit</label>
                <div className="flex flex-wrap gap-2">
                  {['spaces', 'livestream', 'recording'].map((type) => (
                    <label key={type} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.contentTypeFit.includes(type)}
                        onChange={() => toggleEditContentType(type)}
                        className="h-3.5 w-3.5 rounded border-[#333333] bg-[#1a1a1a] text-[#0E61FC] focus:ring-[#0E61FC] focus:ring-offset-0"
                      />
                      <span className="text-sm capitalize text-[#a1a1aa]">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Source */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Source</label>
                <select
                  value={editForm.source}
                  onChange={(e) => setEditForm((f) => ({ ...f, source: e.target.value as GuestSource | '' }))}
                  className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                >
                  <option value="">Select source...</option>
                  {SOURCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
                  rows={2}
                  className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg border border-[#262626] bg-transparent px-4 py-2 text-sm font-medium text-[#a1a1aa] transition-colors hover:bg-[#1a1a1a] hover:text-white"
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
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[#262626] bg-[#111111] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Pause Guest</h2>
              <button
                onClick={() => setShowPauseModal(false)}
                className="rounded-lg p-1 text-[#71717a] transition-colors hover:bg-[#1a1a1a] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-[#a1a1aa]">
              Pausing {guest.name} will exclude them from invite suggestions for the selected duration.
            </p>

            {/* Duration */}
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-[#a1a1aa]">
                Duration
              </label>
              <div className="flex gap-3">
                {(['30', '60', '90'] as const).map((days) => (
                  <label
                    key={days}
                    className={`flex-1 cursor-pointer rounded-lg border px-4 py-3 text-center text-sm font-medium transition-colors ${
                      pauseDuration === days
                        ? 'border-[#0E61FC] bg-[#0E61FC]/10 text-[#0E61FC]'
                        : 'border-[#262626] bg-[#1a1a1a] text-[#a1a1aa] hover:border-[#333333]'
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
              <label className="mb-1.5 block text-sm font-medium text-[#a1a1aa]">
                Reason (optional)
              </label>
              <textarea
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                placeholder="Why are you pausing this guest?"
                rows={3}
                className="w-full rounded-lg border border-[#262626] bg-[#1a1a1a] px-3 py-2 text-sm text-white placeholder-[#71717a] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowPauseModal(false)}
                className="rounded-lg border border-[#262626] bg-transparent px-4 py-2 text-sm font-medium text-[#a1a1aa] transition-colors hover:bg-[#1a1a1a] hover:text-white"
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
