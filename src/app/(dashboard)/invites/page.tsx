'use client';

import { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Users,
  ChevronRight,
  ChevronDown,
  Send,
  Radio,
  Video,
  Mic,
} from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import {
  SuggestedGuests,
  type ScoredGuest,
} from '@/components/invites/suggested-guests';
import { DmComposer } from '@/components/invites/dm-composer';
import type { ActiveInvite, ContentBlockStatus, ShowFormat } from '@/types';

// ─── Demo Data Helpers ────────────────────────────────────────────────────────

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatTimeShort(hour: number, minute: number): string {
  const h = hour > 12 ? hour - 12 : hour;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const m = minute.toString().padStart(2, '0');
  return `${h}:${m} ${ampm}`;
}

const NOW = new Date();

// ─── Active Invites Demo Data (Cross-Team Visibility) ────────────────────────

const DEMO_ACTIVE_INVITES: ActiveInvite[] = [
  {
    inviteId: 'inv-1',
    guestId: 'g-1',
    guestName: 'Anthony Pompliano',
    guestHandle: '@APompliano',
    sentBy: 'Evan',
    sentFromAccount: '@WolfFinancial',
    sentAt: addDays(NOW, -1),
    showName: 'Wolf Financial Daily Space',
    showDate: addDays(NOW, 1),
    status: 'sent',
    channel: 'x_dm',
  },
  {
    inviteId: 'inv-2',
    guestId: 'g-2',
    guestName: 'Layah Heilpern',
    guestHandle: '@LayahHeilpern',
    sentBy: 'Chelsea',
    sentFromAccount: '@USStockMarketN',
    sentAt: addDays(NOW, -2),
    showName: 'Wolf Bitcoin Weekly',
    showDate: addDays(NOW, 2),
    status: 'delivered',
    channel: 'x_dm',
  },
  {
    inviteId: 'inv-3',
    guestId: 'g-3',
    guestName: 'Gareth Soloway',
    guestHandle: '@GarethSoloway',
    sentBy: 'Troy',
    sentFromAccount: '@WolfFinancial',
    sentAt: addDays(NOW, -3),
    showName: 'Wolf Trading Live',
    showDate: addDays(NOW, 3),
    status: 'no_response',
    channel: 'email',
  },
  {
    inviteId: 'inv-4',
    guestId: 'g-5',
    guestName: 'Ben Armstrong',
    guestHandle: '@BenArmstrongDeFi',
    sentBy: 'Eva',
    sentFromAccount: '@WolfFinancial',
    sentAt: addDays(NOW, -1),
    showName: 'Wolf After Hours',
    showDate: addDays(NOW, 5),
    status: 'sent',
    channel: 'x_dm',
  },
  {
    inviteId: 'inv-5',
    guestId: 'g-4',
    guestName: 'Wendy O',
    guestHandle: '@CryptoWendyO',
    sentBy: 'Evan',
    sentFromAccount: '@USStockMarketN',
    sentAt: addDays(NOW, -2),
    showName: 'Wolf Financial Daily Space',
    showDate: addDays(NOW, 1),
    status: 'delivered',
    channel: 'dm',
  },
  {
    inviteId: 'inv-6',
    guestId: 'g-6',
    guestName: 'Lark Davis',
    guestHandle: '@TheCryptoLark',
    sentBy: 'Chelsea',
    sentFromAccount: '@WolfFinancial',
    sentAt: addDays(NOW, 0),
    showName: 'Wolf Interviews',
    showDate: addDays(NOW, 4),
    status: 'no_response',
    channel: 'x_dm',
  },
];

// ─── Content Block Demo Data ──────────────────────────────────────────────────

interface DemoContentBlock {
  id: string;
  showId: string;
  showName: string;
  showColor: string;
  format: ShowFormat;
  date: Date;
  timeStart: string;
  timeEnd: string;
  guestSlotsTotal: number;
  guestSlotsFilled: number;
  status: ContentBlockStatus;
}

const DEMO_CONTENT_BLOCKS: DemoContentBlock[] = [
  {
    id: 'cb-1',
    showId: '1',
    showName: 'Wolf Financial Daily Space',
    showColor: '#0E61FC',
    format: 'spaces',
    date: addDays(NOW, 1),
    timeStart: formatTimeShort(11, 0),
    timeEnd: formatTimeShort(12, 0),
    guestSlotsTotal: 3,
    guestSlotsFilled: 1,
    status: 'needs_guests',
  },
  {
    id: 'cb-2',
    showId: '2',
    showName: 'Wolf Bitcoin Weekly',
    showColor: '#f59e0b',
    format: 'spaces',
    date: addDays(NOW, 2),
    timeStart: formatTimeShort(14, 0),
    timeEnd: formatTimeShort(15, 30),
    guestSlotsTotal: 2,
    guestSlotsFilled: 0,
    status: 'needs_guests',
  },
  {
    id: 'cb-3',
    showId: '3',
    showName: 'Wolf Trading Live',
    showColor: '#22c55e',
    format: 'livestream',
    date: addDays(NOW, 3),
    timeStart: formatTimeShort(12, 0),
    timeEnd: formatTimeShort(13, 0),
    guestSlotsTotal: 2,
    guestSlotsFilled: 1,
    status: 'partially_filled',
  },
  {
    id: 'cb-4',
    showId: '4',
    showName: 'Wolf Interviews',
    showColor: '#a855f7',
    format: 'recording',
    date: addDays(NOW, 4),
    timeStart: formatTimeShort(15, 0),
    timeEnd: formatTimeShort(15, 45),
    guestSlotsTotal: 1,
    guestSlotsFilled: 0,
    status: 'needs_guests',
  },
  {
    id: 'cb-5',
    showId: '5',
    showName: 'Wolf After Hours',
    showColor: '#ef4444',
    format: 'spaces',
    date: addDays(NOW, 5),
    timeStart: formatTimeShort(20, 0),
    timeEnd: formatTimeShort(22, 0),
    guestSlotsTotal: 3,
    guestSlotsFilled: 2,
    status: 'partially_filled',
  },
  {
    id: 'cb-6',
    showId: '1',
    showName: 'Wolf Financial Daily Space',
    showColor: '#0E61FC',
    format: 'spaces',
    date: addDays(NOW, 6),
    timeStart: formatTimeShort(11, 0),
    timeEnd: formatTimeShort(12, 0),
    guestSlotsTotal: 3,
    guestSlotsFilled: 0,
    status: 'needs_guests',
  },
  {
    id: 'cb-7',
    showId: '2',
    showName: 'Wolf Bitcoin Weekly',
    showColor: '#f59e0b',
    format: 'spaces',
    date: addDays(NOW, 9),
    timeStart: formatTimeShort(14, 0),
    timeEnd: formatTimeShort(15, 30),
    guestSlotsTotal: 2,
    guestSlotsFilled: 1,
    status: 'partially_filled',
  },
  {
    id: 'cb-8',
    showId: '3',
    showName: 'Wolf Trading Live',
    showColor: '#22c55e',
    format: 'livestream',
    date: addDays(NOW, 10),
    timeStart: formatTimeShort(12, 0),
    timeEnd: formatTimeShort(13, 0),
    guestSlotsTotal: 2,
    guestSlotsFilled: 0,
    status: 'needs_guests',
  },
];

// ─── Guest Suggestions Demo Data ──────────────────────────────────────────────

const ALL_SUGGESTED_GUESTS: ScoredGuest[] = [
  {
    id: 'g-1',
    name: 'Anthony Pompliano',
    xHandle: 'APompliano',
    email: 'pomp@example.com',
    score: 92,
    scoreBreakdown: {
      categoryMatch: 95,
      quality: 90,
      recency: 85,
      responseRate: 88,
      followers: 95,
    },
    lastAppearance: addDays(NOW, -14).toISOString(),
    followerCount: 1600000,
    responseRate: 85,
    totalAppearances: 8,
  },
  {
    id: 'g-2',
    name: 'Layah Heilpern',
    xHandle: 'LayahHeilpern',
    email: 'layah@example.com',
    score: 88,
    scoreBreakdown: {
      categoryMatch: 90,
      quality: 85,
      recency: 92,
      responseRate: 90,
      followers: 80,
    },
    lastAppearance: addDays(NOW, -7).toISOString(),
    followerCount: 420000,
    responseRate: 90,
    totalAppearances: 12,
  },
  {
    id: 'g-3',
    name: 'Gareth Soloway',
    xHandle: 'GarethSoloway',
    email: 'gareth@example.com',
    score: 85,
    scoreBreakdown: {
      categoryMatch: 88,
      quality: 92,
      recency: 75,
      responseRate: 80,
      followers: 85,
    },
    lastAppearance: addDays(NOW, -21).toISOString(),
    followerCount: 680000,
    responseRate: 78,
    totalAppearances: 6,
  },
  {
    id: 'g-4',
    name: 'Wendy O',
    xHandle: 'CryptoWendyO',
    email: 'wendy@example.com',
    score: 79,
    scoreBreakdown: {
      categoryMatch: 82,
      quality: 78,
      recency: 80,
      responseRate: 85,
      followers: 72,
    },
    lastAppearance: addDays(NOW, -30).toISOString(),
    followerCount: 310000,
    responseRate: 82,
    totalAppearances: 5,
  },
  {
    id: 'g-5',
    name: 'Ben Armstrong',
    xHandle: 'BenArmstrongDeFi',
    email: 'ben@example.com',
    score: 74,
    scoreBreakdown: {
      categoryMatch: 70,
      quality: 75,
      recency: 78,
      responseRate: 80,
      followers: 72,
    },
    lastAppearance: addDays(NOW, -45).toISOString(),
    followerCount: 950000,
    responseRate: 72,
    totalAppearances: 3,
  },
  {
    id: 'g-6',
    name: 'Lark Davis',
    xHandle: 'TheCryptoLark',
    email: 'lark@example.com',
    score: 71,
    scoreBreakdown: {
      categoryMatch: 75,
      quality: 70,
      recency: 65,
      responseRate: 72,
      followers: 78,
    },
    lastAppearance: addDays(NOW, -60).toISOString(),
    followerCount: 520000,
    responseRate: 68,
    totalAppearances: 2,
  },
  {
    id: 'g-7',
    name: 'Michaela Lior',
    xHandle: 'MichaelaLior',
    email: null,
    score: 63,
    scoreBreakdown: {
      categoryMatch: 72,
      quality: 60,
      recency: 55,
      responseRate: 65,
      followers: 58,
    },
    lastAppearance: null,
    followerCount: 85000,
    responseRate: 60,
    totalAppearances: 0,
  },
  {
    id: 'g-8',
    name: 'Davinci Jeremie',
    xHandle: 'Davincij15',
    email: 'davinci@example.com',
    score: 56,
    scoreBreakdown: {
      categoryMatch: 60,
      quality: 55,
      recency: 48,
      responseRate: 62,
      followers: 58,
    },
    lastAppearance: addDays(NOW, -90).toISOString(),
    followerCount: 195000,
    responseRate: 55,
    totalAppearances: 1,
  },
  {
    id: 'g-9',
    name: 'Ivan on Tech',
    xHandle: 'IvanOnTech',
    email: 'ivan@example.com',
    score: 52,
    scoreBreakdown: {
      categoryMatch: 55,
      quality: 50,
      recency: 45,
      responseRate: 60,
      followers: 55,
    },
    lastAppearance: addDays(NOW, -120).toISOString(),
    followerCount: 440000,
    responseRate: 48,
    totalAppearances: 1,
  },
  {
    id: 'g-10',
    name: 'Crypto Banter',
    xHandle: 'CryptoBanter',
    email: null,
    score: 48,
    scoreBreakdown: {
      categoryMatch: 52,
      quality: 45,
      recency: 40,
      responseRate: 50,
      followers: 55,
    },
    lastAppearance: null,
    followerCount: 380000,
    responseRate: 42,
    totalAppearances: 0,
  },
  {
    id: 'g-11',
    name: 'Matt Wallace',
    xHandle: 'MattWallace888',
    email: 'matt@example.com',
    score: 44,
    scoreBreakdown: {
      categoryMatch: 40,
      quality: 42,
      recency: 50,
      responseRate: 48,
      followers: 45,
    },
    lastAppearance: addDays(NOW, -180).toISOString(),
    followerCount: 720000,
    responseRate: 38,
    totalAppearances: 1,
  },
  {
    id: 'g-12',
    name: 'Alex Becker',
    xHandle: 'ZssBecker',
    email: null,
    score: 40,
    scoreBreakdown: {
      categoryMatch: 38,
      quality: 45,
      recency: 35,
      responseRate: 40,
      followers: 48,
    },
    lastAppearance: null,
    followerCount: 610000,
    responseRate: 30,
    totalAppearances: 0,
  },
];

// Map content blocks to subsets of guest suggestions for variety
const GUEST_SUGGESTIONS_MAP: Record<string, string[]> = {
  'cb-1': ['g-1', 'g-2', 'g-3', 'g-5', 'g-7', 'g-8'],
  'cb-2': ['g-1', 'g-3', 'g-4', 'g-6', 'g-8', 'g-9', 'g-11'],
  'cb-3': ['g-2', 'g-4', 'g-5', 'g-6', 'g-10', 'g-12'],
  'cb-4': ['g-1', 'g-2', 'g-3', 'g-7'],
  'cb-5': ['g-4', 'g-5', 'g-9', 'g-10', 'g-11', 'g-12'],
  'cb-6': ['g-2', 'g-3', 'g-6', 'g-7', 'g-8', 'g-9', 'g-10'],
  'cb-7': ['g-1', 'g-4', 'g-5', 'g-11', 'g-12'],
  'cb-8': ['g-3', 'g-6', 'g-7', 'g-8', 'g-9', 'g-10', 'g-11', 'g-12'],
};

// ─── Format Icon Map ──────────────────────────────────────────────────────────

const FORMAT_ICONS: Record<ShowFormat, typeof Radio> = {
  spaces: Radio,
  livestream: Video,
  recording: Mic,
};

// ─── Filter Type ──────────────────────────────────────────────────────────────

type FilterTab = 'needs_guests' | 'all';

// ─── Page Component ───────────────────────────────────────────────────────────

export default function InvitesPage() {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<FilterTab>('needs_guests');
  const [skippedGuests, setSkippedGuests] = useState<Record<string, string[]>>(
    {}
  );
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerGuest, setComposerGuest] = useState<ScoredGuest | null>(null);
  const [teamInvitesOpen, setTeamInvitesOpen] = useState(false);

  // ── Filtered Content Blocks ───────────────────────────────────────────────

  const filteredBlocks = useMemo(() => {
    const sorted = [...DEMO_CONTENT_BLOCKS].sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );
    if (filterTab === 'needs_guests') {
      return sorted.filter(
        (b) => b.status === 'needs_guests' || b.status === 'partially_filled'
      );
    }
    return sorted;
  }, [filterTab]);

  const needsGuestsCount = DEMO_CONTENT_BLOCKS.filter(
    (b) => b.status === 'needs_guests' || b.status === 'partially_filled'
  ).length;

  // ── Selected Block ────────────────────────────────────────────────────────

  const selectedBlock = selectedBlockId
    ? DEMO_CONTENT_BLOCKS.find((b) => b.id === selectedBlockId)
    : null;

  // ── Guest Suggestions for Selected Block (enriched with active invites + flags) ──

  const suggestedGuests = useMemo(() => {
    if (!selectedBlockId) return [];
    const guestIds = GUEST_SUGGESTIONS_MAP[selectedBlockId] || [];
    const blockSkipped = skippedGuests[selectedBlockId] || [];

    const currentBlock = DEMO_CONTENT_BLOCKS.find((b) => b.id === selectedBlockId);
    const currentBlockDate = currentBlock
      ? currentBlock.date.toDateString()
      : null;

    return ALL_SUGGESTED_GUESTS.filter(
      (g) => guestIds.includes(g.id) && !blockSkipped.includes(g.id)
    )
      .map((g) => {
        // Check if this guest already has an active invite from someone
        const invite = DEMO_ACTIVE_INVITES.find((ai) => ai.guestId === g.id);
        const activeInvite = invite
          ? {
              sentBy: invite.sentBy,
              sentAt: formatDateShort(invite.sentAt),
              showName: invite.showName,
              status: invite.status,
              account: invite.sentFromAccount,
            }
          : null;

        // Check for schedule clash — guest is confirmed for another show on the same day
        const hasClash =
          currentBlockDate &&
          DEMO_ACTIVE_INVITES.some(
            (ai) =>
              ai.guestId === g.id &&
              (ai.status === 'accepted' || ai.status === 'confirmed') &&
              ai.showDate.toDateString() === currentBlockDate
          );

        // Demo flags — Matt Wallace is blacklisted, Crypto Banter is red-flagged
        let flag: string | undefined;
        let flagReason: string | undefined;
        if (g.id === 'g-11') {
          flag = 'blacklisted';
          flagReason = 'Repeated no-shows and unprofessional behavior';
        } else if (g.id === 'g-10') {
          flag = 'red_flag';
          flagReason = 'Controversial takes — vet before inviting';
        }

        return {
          ...g,
          activeInvite,
          flag,
          flagReason,
          scheduleClash: hasClash || false,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [selectedBlockId, skippedGuests]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleSkipGuest(guestId: string) {
    if (!selectedBlockId) return;
    setSkippedGuests((prev) => ({
      ...prev,
      [selectedBlockId]: [...(prev[selectedBlockId] || []), guestId],
    }));
  }

  function handleInviteGuest(guestId: string) {
    const guest = ALL_SUGGESTED_GUESTS.find((g) => g.id === guestId);
    if (!guest) return;
    setComposerGuest(guest);
    setComposerOpen(true);
  }

  function handleResetSkipped() {
    if (!selectedBlockId) return;
    setSkippedGuests((prev) => {
      const next = { ...prev };
      delete next[selectedBlockId];
      return next;
    });
  }

  function handleSendInvite() {
    // In real app, would save invite to DB
    // Remove guest from suggestions after sending
    if (composerGuest && selectedBlockId) {
      handleSkipGuest(composerGuest.id);
    }
    setComposerOpen(false);
    setComposerGuest(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Page Header */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Invite Queue</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Match guests to upcoming shows and send invites.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#0E61FC]/10 px-3 py-1 text-xs font-medium text-[#0E61FC]">
              {needsGuestsCount} shows need guests
            </span>
          </div>
        </div>
      </div>

      {/* ── Team Invites Collapsible Panel ─────────────────────────────── */}
      <div className="shrink-0 border-b border-[var(--border-subtle)]">
        <button
          onClick={() => setTeamInvitesOpen((o) => !o)}
          className="flex w-full items-center gap-2 px-6 py-3 text-left transition-colors hover:bg-[var(--bg-secondary)]"
        >
          <Users className="h-4 w-4 text-[var(--text-tertiary)]" />
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Team Invites
            </span>
            <InfoTooltip text="All pending invites across the team. See who sent what and whether the guest responded." />
          </div>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0E61FC]/10 px-1.5 text-[11px] font-semibold text-[#0E61FC]">
            {DEMO_ACTIVE_INVITES.length}
          </span>
          <ChevronDown
            className={`ml-auto h-4 w-4 text-[var(--text-tertiary)] transition-transform ${
              teamInvitesOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {teamInvitesOpen && (
          <div className="overflow-x-auto px-6 pb-4">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)]">
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">Guest</th>
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">Invited By</th>
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">Show</th>
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">Date</th>
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">From Account</th>
                  <th className="pb-2 pr-4 text-xs font-medium text-[var(--text-tertiary)]">Status</th>
                  <th className="pb-2 text-xs font-medium text-[var(--text-tertiary)]">Channel</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_ACTIVE_INVITES.map((invite) => (
                  <tr
                    key={invite.inviteId}
                    className="border-b border-[var(--border-subtle)] last:border-b-0"
                  >
                    <td className="py-2.5 pr-4">
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{invite.guestName}</p>
                        <p className="text-xs text-[var(--text-tertiary)]">{invite.guestHandle}</p>
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 text-sm text-[var(--text-secondary)]">{invite.sentBy}</td>
                    <td className="py-2.5 pr-4 text-sm text-[var(--text-secondary)]">{invite.showName}</td>
                    <td className="py-2.5 pr-4 text-sm text-[var(--text-secondary)]">{formatDateShort(invite.showDate)}</td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-[var(--bg-hover)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                        {invite.sentFromAccount}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">
                      <StatusBadge status={invite.status} />
                    </td>
                    <td className="py-2.5 text-xs capitalize text-[var(--text-secondary)]">
                      {invite.channel.replace('_', ' ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Split View */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* ── Left Panel: Upcoming Content Blocks ──────────────────────────── */}
        <div className="flex w-full flex-col border-b border-[var(--border-subtle)] max-lg:max-h-[40vh] lg:w-[40%] lg:border-b-0 lg:border-r">
          {/* Panel Header + Filter Tabs */}
          <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Upcoming Shows{' '}
                  <span className="text-[var(--text-tertiary)]">
                    ({filteredBlocks.length})
                  </span>
                </h2>
                <InfoTooltip text="Upcoming show episodes with empty guest slots. Click one to see suggested guests." />
              </div>
            </div>
            <div className="mt-2 flex gap-1 rounded-lg border border-[var(--border-subtle)] p-0.5">
              <button
                onClick={() => setFilterTab('needs_guests')}
                className={`flex-1 inline-flex items-center justify-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterTab === 'needs_guests'
                    ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                Needs Guests
                <InfoTooltip text="Zero guests booked. This show needs attention." position="right" />
              </button>
              <button
                onClick={() => setFilterTab('all')}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterTab === 'all'
                    ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                All Upcoming
              </button>
            </div>
          </div>

          {/* Content Block List */}
          <div className="flex-1 overflow-y-auto">
            {filteredBlocks.map((block) => {
              const isSelected = selectedBlockId === block.id;
              const FormatIcon = FORMAT_ICONS[block.format];
              const fillPercent =
                block.guestSlotsTotal > 0
                  ? (block.guestSlotsFilled / block.guestSlotsTotal) * 100
                  : 0;

              return (
                <button
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`group w-full border-l-[3px] px-4 py-3 text-left transition-all ${
                    isSelected
                      ? 'border-l-[#0E61FC] bg-[#0E61FC]/5'
                      : 'border-l-transparent hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {/* Show name with color dot */}
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: block.showColor }}
                        />
                        <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {block.showName}
                        </span>
                      </div>

                      {/* Date + time */}
                      <div className="mt-1.5 flex items-center gap-3">
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                          <Calendar className="h-3 w-3 text-[var(--text-tertiary)]" />
                          {formatDateShort(block.date)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                          <Clock className="h-3 w-3 text-[var(--text-tertiary)]" />
                          {block.timeStart}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                          <FormatIcon className="h-3 w-3" />
                        </span>
                      </div>

                      {/* Guest status bar */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${fillPercent}%`,
                              backgroundColor:
                                fillPercent >= 100
                                  ? '#22c55e'
                                  : fillPercent > 0
                                    ? '#f59e0b'
                                    : '#ef4444',
                            }}
                          />
                        </div>
                        <span className="shrink-0 text-xs text-[var(--text-tertiary)]">
                          {block.guestSlotsFilled}/{block.guestSlotsTotal}{' '}
                          filled
                        </span>
                      </div>
                    </div>

                    {/* Status badge + chevron */}
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <div className="flex items-center gap-1">
                        <StatusBadge status={block.status} />
                        {block.status === 'partially_filled' && (
                          <InfoTooltip text="Some guests confirmed but not all. Keep booking." position="left" />
                        )}
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 transition-colors ${
                          isSelected
                            ? 'text-[#0E61FC]'
                            : 'text-[var(--border)] group-hover:text-[var(--text-tertiary)]'
                        }`}
                      />
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredBlocks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Calendar className="mb-3 h-8 w-8 text-[var(--text-tertiary)]" />
                <p className="text-sm text-[var(--text-secondary)]">
                  No upcoming shows match this filter
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Panel: Guest Suggestions ───────────────────────────────── */}
        <div className="flex min-h-0 flex-1 flex-col">
          {selectedBlock ? (
            <SuggestedGuests
              showName={selectedBlock.showName}
              showDate={`${formatDateShort(selectedBlock.date)} at ${selectedBlock.timeStart}`}
              guests={suggestedGuests}
              onInvite={handleInviteGuest}
              onSkip={handleSkipGuest}
              onResetSkipped={handleResetSkipped}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="mb-4 rounded-full bg-[var(--bg-hover)] p-4">
                <Send className="h-10 w-10 text-[var(--text-tertiary)]" strokeWidth={1.5} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
                Select a Show
              </h3>
              <p className="max-w-sm text-sm text-[var(--text-secondary)]">
                Choose an upcoming show from the left panel to see guest
                suggestions ranked by match score.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── DM Composer Modal ──────────────────────────────────────────────── */}
      {composerGuest && selectedBlock && (
        <DmComposer
          open={composerOpen}
          onClose={() => {
            setComposerOpen(false);
            setComposerGuest(null);
          }}
          guest={{
            name: composerGuest.name,
            xHandle: composerGuest.xHandle,
            email: composerGuest.email,
          }}
          show={{
            name: selectedBlock.showName,
            date: formatDateShort(selectedBlock.date),
            time: selectedBlock.timeStart,
          }}
          onSend={handleSendInvite}
        />
      )}
    </div>
  );
}
