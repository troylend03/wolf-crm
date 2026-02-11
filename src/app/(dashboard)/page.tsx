'use client';

import { useState } from 'react';
import {
  Users,
  UserPlus,
  Mic2,
  BarChart3,
  MessageSquare,
  Plus,
  Radio,
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Send,
  Star,
  Heart,
  ExternalLink,
  Check,
} from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { getInitials } from '@/lib/utils';
import type { PostShowReminder, PostShowGuest, ThankYouStatus, FollowUpItem, FollowUpReason } from '@/types';

/* ──────────────────────────────────────────────
   Demo data
   ────────────────────────────────────────────── */

const STATS = [
  {
    label: 'Total Guests',
    value: '127',
    icon: Users,
    trend: { value: '+12%', positive: true },
    color: '#0E61FC',
  },
  {
    label: 'New This Month',
    value: '14',
    icon: UserPlus,
    trend: { value: '+3', positive: true },
    color: '#34C759',
  },
  {
    label: 'Appearances',
    value: '38',
    icon: Mic2,
    trend: { value: '+18%', positive: true },
    color: '#AF52DE',
  },
  {
    label: 'Fill Rate',
    value: '82%',
    icon: BarChart3,
    trend: { value: '-4%', positive: false },
    color: '#FF9F0A',
  },
  {
    label: 'Response Rate',
    value: '64%',
    icon: MessageSquare,
    trend: { value: '+8%', positive: true },
    color: '#FF375F',
  },
] as const;

const UPCOMING_SHOWS = [
  {
    id: '1',
    name: 'Wolf Financial Daily Space',
    date: 'Feb 11, 2026',
    time: '2:00 PM EST',
    format: 'spaces' as const,
    guestsFilled: 3,
    guestsNeeded: 4,
  },
  {
    id: '2',
    name: 'Wolf Bitcoin Weekly',
    date: 'Feb 13, 2026',
    time: '7:00 PM EST',
    format: 'livestream' as const,
    guestsFilled: 1,
    guestsNeeded: 3,
  },
  {
    id: '3',
    name: 'Wolf Trading Live',
    date: 'Feb 14, 2026',
    time: '12:00 PM EST',
    format: 'recording' as const,
    guestsFilled: 2,
    guestsNeeded: 2,
  },
];

const RECENT_ACTIVITY = [
  {
    id: '1',
    icon: CheckCircle2,
    color: 'var(--success)',
    text: 'Dan Niles accepted invite for Daily Space',
    time: '2 hours ago',
  },
  {
    id: '2',
    icon: Send,
    color: 'var(--accent)',
    text: 'Invite sent to Raoul Pal for Bitcoin Weekly',
    time: '4 hours ago',
  },
  {
    id: '3',
    icon: Star,
    color: '#FF9F0A',
    text: 'Scott Melker rated 9/10 after appearance',
    time: '6 hours ago',
  },
  {
    id: '4',
    icon: UserPlus,
    color: 'var(--success)',
    text: 'Credible Crypto added via intake form',
    time: '1 day ago',
  },
  {
    id: '5',
    icon: Mic2,
    color: '#AF52DE',
    text: 'Wolf Trading Live completed with 3 guests',
    time: '1 day ago',
  },
];

const FORMAT_COLORS: Record<string, string> = {
  spaces: '#0E61FC',
  livestream: '#FF375F',
  recording: '#AF52DE',
};

// ─── Post-Show Thank You Demo Data ───────────────────────────────────────────

const NOW = new Date();

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

const DEMO_COMPLETED_SHOWS_INITIAL: PostShowReminder[] = [
  {
    id: 'ps-1',
    showName: 'Wolf Financial Daily Space',
    showDate: NOW,
    completedAt: NOW,
    guests: [
      {
        guestId: 'g-1',
        guestName: 'Anthony Pompliano',
        xHandle: 'APompliano',
        thankYouStatus: 'pending',
        thankYouSentAt: null,
        thankYouSentBy: null,
        personalNote: null,
      },
      {
        guestId: 'g-2',
        guestName: 'Layah Heilpern',
        xHandle: 'LayahHeilpern',
        thankYouStatus: 'pending',
        thankYouSentAt: null,
        thankYouSentBy: null,
        personalNote: null,
      },
      {
        guestId: 'g-3',
        guestName: 'Gareth Soloway',
        xHandle: 'GarethSoloway',
        thankYouStatus: 'pending',
        thankYouSentAt: null,
        thankYouSentBy: null,
        personalNote: null,
      },
    ],
  },
  {
    id: 'ps-2',
    showName: 'Wolf Bitcoin Weekly',
    showDate: addDays(NOW, -1),
    completedAt: addDays(NOW, -1),
    guests: [
      {
        guestId: 'g-4',
        guestName: 'Wendy O',
        xHandle: 'CryptoWendyO',
        thankYouStatus: 'sent',
        thankYouSentAt: addDays(NOW, -1),
        thankYouSentBy: 'Evan',
        personalNote: 'Great insights on BTC dominance!',
      },
      {
        guestId: 'g-5',
        guestName: 'Ben Armstrong',
        xHandle: 'BenArmstrongDeFi',
        thankYouStatus: 'pending',
        thankYouSentAt: null,
        thankYouSentBy: null,
        personalNote: null,
      },
    ],
  },
];

// ─── Follow-Up Queue Demo Data ──────────────────────────────────────────────

const FOLLOW_UP_QUEUE: FollowUpItem[] = [
  {
    guestId: '1', guestName: 'Dan Niles', xHandle: 'danniles',
    lastContactDate: new Date(Date.now() - 9 * 86400000),
    daysSinceContact: 9, reason: 'stale_contact',
    reasonLabel: 'Last contacted 9 days ago', lifecycleStage: 'retained',
  },
  {
    guestId: '8', guestName: 'Peter Schiff', xHandle: 'PeterSchiff',
    lastContactDate: new Date(Date.now() - 13 * 86400000),
    daysSinceContact: 13, reason: 'no_response',
    reasonLabel: 'Invited 13 days ago — no response', lifecycleStage: 'contacted',
  },
  {
    guestId: '7', guestName: 'Lyn Alden', xHandle: 'LynAldenContact',
    lastContactDate: new Date(Date.now() - 26 * 86400000),
    daysSinceContact: 26, reason: 'stale_contact',
    reasonLabel: 'Last contacted 26 days ago', lifecycleStage: 'retained',
  },
  {
    guestId: '12', guestName: 'Ran Neuner', xHandle: 'CryptoBanter',
    lastContactDate: new Date(Date.now() - 19 * 86400000),
    daysSinceContact: 19, reason: 'retention_reachout',
    reasonLabel: "Hasn't appeared in 21 days — retained guest", lifecycleStage: 'retained',
  },
  {
    guestId: '9', guestName: 'Jim Bianco', xHandle: 'biaboratory',
    lastContactDate: new Date(Date.now() - 23 * 86400000),
    daysSinceContact: 23, reason: 'no_response',
    reasonLabel: 'No invite follow-up in 23 days', lifecycleStage: 'responded',
  },
];

const FOLLOW_UP_REASON_COLORS: Record<FollowUpReason, { bg: string; text: string }> = {
  stale_contact: { bg: '#eab30815', text: '#eab308' },
  no_response: { bg: '#f9731615', text: '#f97316' },
  retention_reachout: { bg: '#0E61FC15', text: '#0E61FC' },
  overdue_invite: { bg: '#ef444415', text: '#ef4444' },
};

const STAT_TOOLTIPS: Record<string, string> = {
  'Total Guests': 'The total number of people in your guest database, including all lifecycle stages.',
  'New This Month': 'Guests added this month from any source — DM outreach, intake forms, referrals, or manual entry.',
  'Appearances': 'Total guest appearances across all shows this month. One guest on one show = one appearance.',
  'Fill Rate': 'Percentage of available guest slots booked across upcoming shows. 100% = every slot filled.',
  'Response Rate': 'Percentage of invites that got any response (accepted or declined). Higher is better.',
};

const FOLLOW_UP_REASON_TOOLTIPS: Record<FollowUpReason, string> = {
  stale_contact: 'It has been 7+ days since the last contact with this guest. Time to reach out.',
  no_response: 'An invite was sent but the guest never responded. Consider a follow-up.',
  retention_reachout: "This regular guest hasn't appeared recently. A quick check-in keeps them engaged.",
  overdue_invite: 'This invite is overdue and needs attention.',
};

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export default function DashboardPage() {
  const [fabHovered, setFabHovered] = useState(false);
  const [completedShows, setCompletedShows] = useState<PostShowReminder[]>(
    DEMO_COMPLETED_SHOWS_INITIAL
  );
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [showNoteFor, setShowNoteFor] = useState<string | null>(null);
  const [followUpQueue, setFollowUpQueue] = useState<FollowUpItem[]>(FOLLOW_UP_QUEUE);

  function handleSendThankYou(showId: string, guestId: string) {
    const noteKey = `${showId}-${guestId}`;
    const note = noteInputs[noteKey] || null;
    setCompletedShows((prev) =>
      prev.map((show) =>
        show.id === showId
          ? {
              ...show,
              guests: show.guests.map((g) =>
                g.guestId === guestId
                  ? {
                      ...g,
                      thankYouStatus: 'sent' as ThankYouStatus,
                      thankYouSentAt: new Date(),
                      thankYouSentBy: 'You',
                      personalNote: note,
                    }
                  : g
              ),
            }
          : show
      )
    );
    setShowNoteFor(null);
  }

  function formatShowDate(date: Date): string {
    const today = new Date();
    const diffDays = Math.floor(
      (today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* ── Welcome Header ── */}
      <div>
        <h1
          className="text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          Welcome back
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          {today}
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div data-tour="dashboard-stats" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl p-5"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Icon */}
              <div
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: `${stat.color}15`,
                  color: stat.color,
                }}
              >
                <Icon size={20} strokeWidth={1.8} />
              </div>

              {/* Value */}
              <p
                className="text-2xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </p>

              {/* Label */}
              <div
                className="mt-0.5 flex items-center gap-1.5"
              >
                <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
                  {stat.label}
                </span>
                {STAT_TOOLTIPS[stat.label] && (
                  <InfoTooltip text={STAT_TOOLTIPS[stat.label]} />
                )}
              </div>

              {/* Trend badge */}
              <div className="mt-2 flex items-center gap-1">
                {stat.trend.positive ? (
                  <TrendingUp
                    size={12}
                    style={{ color: 'var(--success)' }}
                  />
                ) : (
                  <TrendingDown
                    size={12}
                    style={{ color: 'var(--danger)' }}
                  />
                )}
                <span
                  className="text-xs font-semibold"
                  style={{
                    color: stat.trend.positive
                      ? 'var(--success)'
                      : 'var(--danger)',
                  }}
                >
                  {stat.trend.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Upcoming Shows ── */}
      <section>
        <div className="mb-4 flex items-center gap-1.5">
          <h2
            className="text-lg font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Upcoming Shows
          </h2>
          <InfoTooltip text="Shows happening in the next 7 days. The bar shows how many guest slots are filled." />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_SHOWS.map((show) => {
            const fillPct =
              (show.guestsFilled / show.guestsNeeded) * 100;
            const isFull = show.guestsFilled >= show.guestsNeeded;

            return (
              <div
                key={show.id}
                className="rounded-2xl p-5"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {/* Header row */}
                <div className="mb-3 flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3
                      className="truncate text-sm font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {show.name}
                    </h3>
                    <div
                      className="mt-1 flex items-center gap-1.5 text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Clock size={12} />
                      <span>
                        {show.date} &middot; {show.time}
                      </span>
                    </div>
                  </div>

                  {/* Format badge */}
                  <span
                    className="ml-2 shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${FORMAT_COLORS[show.format]}15`,
                      color: FORMAT_COLORS[show.format],
                    }}
                  >
                    {show.format}
                  </span>
                </div>

                {/* Guest fill progress */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Guest Slots
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color: isFull
                          ? 'var(--success)'
                          : 'var(--text-primary)',
                      }}
                    >
                      {show.guestsFilled}/{show.guestsNeeded}
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--bg-hover)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(fillPct, 100)}%`,
                        backgroundColor: isFull
                          ? 'var(--success)'
                          : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Post-Show Thank Yous ── */}
      {completedShows.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Heart size={20} style={{ color: '#FF375F' }} />
            <div className="flex items-center gap-1.5">
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Post-Show Thank Yous
              </h2>
              <InfoTooltip text="After a show ends, send a quick DM to every guest. Keeps the relationship warm and increases rebooking." />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
            {completedShows.map((show) => {
              const pendingCount = show.guests.filter(
                (g) => g.thankYouStatus === 'pending'
              ).length;
              return (
                <div
                  key={show.id}
                  className="rounded-2xl p-5"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {/* Show Header */}
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3
                        className="text-sm font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {show.showName}
                      </h3>
                      <p
                        className="mt-0.5 text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Completed {formatShowDate(show.completedAt)}
                      </p>
                    </div>
                    {pendingCount > 0 && (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: '#FF375F15',
                          color: '#FF375F',
                        }}
                      >
                        {pendingCount} pending
                      </span>
                    )}
                  </div>

                  {/* Guest List */}
                  <div className="space-y-3">
                    {show.guests.map((guest) => {
                      const noteKey = `${show.id}-${guest.guestId}`;
                      const isShowingNote = showNoteFor === noteKey;
                      const isSent = guest.thankYouStatus === 'sent';

                      return (
                        <div key={guest.guestId}>
                          <div className="flex items-center gap-3">
                            <Avatar name={guest.guestName} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate text-sm font-medium"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {guest.guestName}
                              </p>
                              {guest.xHandle && (
                                <p
                                  className="truncate text-xs"
                                  style={{ color: 'var(--text-tertiary)' }}
                                >
                                  @{guest.xHandle}
                                </p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              {isSent ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#22c55e]/10 px-2.5 py-1 text-xs font-medium text-[#22c55e]">
                                  <Check size={12} />
                                  Sent
                                </span>
                              ) : (
                                <button
                                  onClick={() => {
                                    if (isShowingNote) {
                                      handleSendThankYou(show.id, guest.guestId);
                                    } else {
                                      setShowNoteFor(noteKey);
                                    }
                                  }}
                                  className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                                  style={{
                                    backgroundColor: '#FF375F',
                                    color: '#ffffff',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#e0304f';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#FF375F';
                                  }}
                                >
                                  {isShowingNote ? 'Send' : 'Send Thank You'}
                                </button>
                              )}
                              {guest.xHandle && (
                                <a
                                  href={`https://x.com/${guest.xHandle}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                                  style={{
                                    border: '1px solid var(--border-subtle)',
                                    color: 'var(--text-tertiary)',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.color = 'var(--text-tertiary)';
                                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                                  }}
                                  title="Open X profile"
                                >
                                  <ExternalLink size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                          {/* Personal note input */}
                          {isShowingNote && !isSent && (
                            <div className="mt-2 ml-11">
                              <input
                                type="text"
                                placeholder="Add a personal note (optional)..."
                                value={noteInputs[noteKey] || ''}
                                onChange={(e) =>
                                  setNoteInputs((prev) => ({
                                    ...prev,
                                    [noteKey]: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg px-3 py-2 text-xs outline-none transition-colors"
                                style={{
                                  backgroundColor: 'var(--bg-hover)',
                                  border: '1px solid var(--border-subtle)',
                                  color: 'var(--text-primary)',
                                }}
                                onFocus={(e) => {
                                  e.currentTarget.style.borderColor = 'var(--accent)';
                                }}
                                onBlur={(e) => {
                                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                                }}
                              />
                            </div>
                          )}
                          {/* Show sent note if exists */}
                          {isSent && guest.personalNote && (
                            <p
                              className="mt-1 ml-11 text-xs italic"
                              style={{ color: 'var(--text-tertiary)' }}
                            >
                              &ldquo;{guest.personalNote}&rdquo;
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Follow-Up Queue ── */}
      {followUpQueue.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Clock size={20} style={{ color: '#FF9F0A' }} />
            <div className="flex items-center gap-1.5">
              <h2
                className="text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Follow-Up Queue
              </h2>
              <InfoTooltip text="Guests who need attention — no response to an invite, not contacted recently, or due for a check-in." />
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: '#FF9F0A15',
                color: '#FF9F0A',
              }}
            >
              {followUpQueue.length}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
            {followUpQueue.map((item) => {
              const reasonColor = FOLLOW_UP_REASON_COLORS[item.reason];
              return (
                <div
                  key={item.guestId}
                  className="flex items-center gap-3 rounded-2xl p-4"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {/* Initials Avatar */}
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--bg-hover)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {getInitials(item.guestName)}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className="truncate text-sm font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.guestName}
                      </p>
                      {item.xHandle && (
                        <a
                          href={`https://x.com/${item.xHandle}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs transition-colors hover:underline"
                          style={{ color: 'var(--text-tertiary)' }}
                        >
                          @{item.xHandle}
                        </a>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: reasonColor.bg,
                            color: reasonColor.text,
                          }}
                        >
                          {item.reasonLabel}
                        </span>
                        {FOLLOW_UP_REASON_TOOLTIPS[item.reason] && (
                          <InfoTooltip text={FOLLOW_UP_REASON_TOOLTIPS[item.reason]} position="right" />
                        )}
                      </span>
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: 'var(--text-tertiary)' }}
                      >
                        {item.daysSinceContact}d ago
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-colors"
                      style={{ backgroundColor: 'var(--accent)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent)';
                      }}
                    >
                      Send DM
                    </button>
                    <button
                      className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{ color: 'var(--text-tertiary)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--text-tertiary)';
                      }}
                      onClick={() =>
                        setFollowUpQueue((prev) =>
                          prev.filter((q) => q.guestId !== item.guestId)
                        )
                      }
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Recent Activity ── */}
      <section>
        <h2
          className="mb-4 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Recent Activity
        </h2>

        <div
          className="overflow-hidden rounded-2xl"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {RECENT_ACTIVITY.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 px-5 py-4"
                style={{
                  borderBottom:
                    idx < RECENT_ACTIVITY.length - 1
                      ? '1px solid var(--border-subtle)'
                      : undefined,
                }}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${item.color}15`,
                    color: item.color,
                  }}
                >
                  <Icon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.text}
                  </p>
                </div>
                <span
                  className="shrink-0 text-xs"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {item.time}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Floating Action Button ── */}
      <button
        className="fixed bottom-6 right-6 z-20 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform duration-200 hover:scale-105"
        style={{
          backgroundColor: fabHovered
            ? 'var(--accent-hover)'
            : 'var(--accent)',
          color: '#ffffff',
        }}
        aria-label="Add new guest"
        onMouseEnter={() => setFabHovered(true)}
        onMouseLeave={() => setFabHovered(false)}
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
    </div>
  );
}
