'use client';

import { useState } from 'react';
import {
  Star,
  Clock,
  Users,
  TrendingUp,
  Zap,
  ChevronRight,
  X as XIcon,
  AlertTriangle,
  Ban,
  AlertOctagon,
} from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { formatNumber } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScoreBreakdown {
  categoryMatch: number;
  quality: number;
  recency: number;
  responseRate: number;
  followers: number;
}

export interface ScoredGuest {
  id: string;
  name: string;
  xHandle: string;
  email: string | null;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  lastAppearance: string | null;
  followerCount: number;
  responseRate: number;
  totalAppearances: number;
  activeInvite?: {
    sentBy: string;
    sentAt: string;
    showName: string;
    status: string;
    account: string;
  } | null;
  flag?: string;
  flagReason?: string;
  scheduleClash?: boolean;
}

interface SuggestedGuestsProps {
  showName: string;
  showDate: string;
  guests: ScoredGuest[];
  onInvite: (guestId: string) => void;
  onSkip: (guestId: string) => void;
  onResetSkipped?: () => void;
}

// ─── Score Color Helper ───────────────────────────────────────────────────────

function getScoreColor(score: number): {
  bg: string;
  text: string;
  ring: string;
} {
  if (score >= 70)
    return {
      bg: 'bg-[#22c55e]/10',
      text: 'text-[#22c55e]',
      ring: 'ring-[#22c55e]/30',
    };
  if (score >= 50)
    return {
      bg: 'bg-[#f59e0b]/10',
      text: 'text-[#f59e0b]',
      ring: 'ring-[#f59e0b]/30',
    };
  return {
    bg: 'bg-[#ef4444]/10',
    text: 'text-[#ef4444]',
    ring: 'ring-[#ef4444]/30',
  };
}

function formatLastAppearance(dateStr: string | null): string {
  if (!dateStr) return 'Never';
  const date = new Date(dateStr);
  const now = new Date();
  const days = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

// ─── Score Breakdown Labels ───────────────────────────────────────────────────

const BREAKDOWN_ITEMS: {
  key: keyof ScoreBreakdown;
  label: string;
  icon: typeof Star;
  tooltip: string;
}[] = [
  { key: 'categoryMatch', label: 'Category Match', icon: Zap, tooltip: 'How well this guest\'s expertise matches the show topic.' },
  { key: 'quality', label: 'Quality', icon: Star, tooltip: 'Based on their overall quality score from past appearances.' },
  { key: 'recency', label: 'Recency', icon: Clock, tooltip: 'Longer since last appearance = higher score to encourage rotation.' },
  { key: 'responseRate', label: 'Response Rate', icon: TrendingUp, tooltip: 'How likely this guest is to respond to your invite.' },
  { key: 'followers', label: 'Followers', icon: Users, tooltip: 'Larger audiences bring more listeners to the show.' },
];

// ─── Guest Card Component ─────────────────────────────────────────────────────

function GuestSuggestionCard({
  guest,
  onInvite,
  onSkip,
}: {
  guest: ScoredGuest;
  onInvite: () => void;
  onSkip: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const scoreColors = getScoreColor(guest.score);
  const isBlacklisted = guest.flag === 'blacklisted';
  const isRedFlag = guest.flag === 'red_flag';

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        isBlacklisted
          ? 'border-[#ef4444]/40 opacity-60'
          : isRedFlag
            ? 'border-[#f97316]/30'
            : ''
      }`}
      style={{
        backgroundColor: 'var(--bg-secondary)',
        ...(!isBlacklisted && !isRedFlag ? { borderColor: 'var(--border)' } : {}),
      }}>
      {/* ── Conditional Warning Banners ── */}
      {isBlacklisted && (
        <div className="mb-3 flex items-center gap-2 rounded-md bg-[#ef4444]/10 px-3 py-2">
          <Ban className="h-4 w-4 shrink-0 text-[#ef4444]" />
          <span className="text-xs font-semibold text-[#ef4444]">
            BLACKLISTED — Do not invite
          </span>
        </div>
      )}
      {isRedFlag && (
        <div className="mb-3 flex items-center gap-2 rounded-md bg-[#f97316]/10 px-3 py-2">
          <AlertOctagon className="h-4 w-4 shrink-0 text-[#f97316]" />
          <span className="text-xs font-semibold text-[#f97316]">
            RED FLAG: {guest.flagReason}
          </span>
        </div>
      )}
      {guest.activeInvite && !isBlacklisted && (
        <div className="mb-3 flex items-center gap-2 rounded-md bg-[#f59e0b]/10 px-3 py-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#f59e0b]" />
          <span className="text-xs font-medium text-[#f59e0b]">
            Already invited by {guest.activeInvite.sentBy} for {guest.activeInvite.showName} ({guest.activeInvite.status.replace('_', ' ')})
          </span>
        </div>
      )}
      {guest.scheduleClash && (
        <div className="mb-3 flex items-center gap-2 rounded-md bg-[#f59e0b]/10 px-3 py-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#f59e0b]" />
          <span className="text-xs font-medium text-[#f59e0b]">
            Schedule clash — already confirmed for another show on this day
          </span>
          <InfoTooltip text="This guest is already booked for another show the same day." position="right" />
        </div>
      )}

      <div className="flex items-start gap-3">
        {/* Score Badge */}
        <button
          onClick={() => setExpanded(!expanded)}
          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full ring-2 ${scoreColors.bg} ${scoreColors.text} ${scoreColors.ring} transition-transform hover:scale-105`}
          title="Click to see score breakdown"
        >
          <span className="text-base font-bold leading-tight">
            {guest.score}
          </span>
          <span className="text-[8px] font-medium opacity-70">/ 100</span>
        </button>

        {/* Guest info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Avatar name={guest.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {guest.name}
              </p>
              <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                @{guest.xHandle}
              </p>
            </div>
          </div>

          {/* Quick stats */}
          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
              <Users className="h-3 w-3 text-[var(--text-secondary)]" />
              {formatNumber(guest.followerCount)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
              <TrendingUp className="h-3 w-3 text-[var(--text-secondary)]" />
              {guest.responseRate}%
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
              <Star className="h-3 w-3 text-[var(--text-secondary)]" />
              {guest.totalAppearances} shows
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
              <Clock className="h-3 w-3 text-[var(--text-secondary)]" />
              {formatLastAppearance(guest.lastAppearance)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onSkip}
            className="flex h-8 w-8 items-center justify-center rounded-lg border text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            style={{ borderColor: 'var(--border)' }}
            title="Skip this guest"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onInvite}
            disabled={isBlacklisted}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              isBlacklisted
                ? 'cursor-not-allowed'
                : 'bg-[#0E61FC] text-white hover:bg-[#0A4FD4]'
            }`}
            style={isBlacklisted ? { backgroundColor: 'var(--bg-hover)', color: 'var(--text-secondary)' } : undefined}
          >
            Invite
          </button>
        </div>
      </div>

      {/* Score Breakdown (expandable) */}
      {expanded && (
        <div className="mt-3 rounded-lg border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Score Breakdown
          </p>
          <div className="space-y-2">
            {BREAKDOWN_ITEMS.map(({ key, label, icon: Icon, tooltip }) => {
              const value = guest.scoreBreakdown[key];
              return (
                <div key={key} className="flex items-center gap-2">
                  <Icon className="h-3 w-3 shrink-0 text-[var(--text-secondary)]" />
                  <span className="w-28 shrink-0 inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                    {label}
                    <InfoTooltip text={tooltip} />
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${value}%`,
                        backgroundColor:
                          value >= 70
                            ? '#22c55e'
                            : value >= 50
                              ? '#f59e0b'
                              : '#ef4444',
                      }}
                    />
                  </div>
                  <span className="w-8 text-right text-xs font-medium text-[var(--text-tertiary)]">
                    {value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function SuggestedGuests({
  showName,
  showDate,
  guests,
  onInvite,
  onSkip,
  onResetSkipped,
}: SuggestedGuestsProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b px-6 py-4" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-1.5">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Suggested Guests for {showName}
          </h2>
          <InfoTooltip text="Guests ranked by fit for this show. Higher score = better match." />
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm" style={{ color: 'var(--text-tertiary)' }}>{showDate}</span>
          <span style={{ color: 'var(--border)' }}>&middot;</span>
          <span className="text-sm text-[var(--text-secondary)]">
            Ranked by match score
          </span>
        </div>
      </div>

      {/* Guest List */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-3">
          {guests.map((guest) => (
            <GuestSuggestionCard
              key={guest.id}
              guest={guest}
              onInvite={() => onInvite(guest.id)}
              onSkip={() => onSkip(guest.id)}
            />
          ))}
        </div>

        {guests.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 rounded-full p-3" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <Users className="h-6 w-6" style={{ color: 'var(--text-secondary)' }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
              No more suggestions
            </p>
            <p className="text-xs text-[var(--text-tertiary)] max-w-xs mb-4">
              All suggested guests have been invited or skipped. Reset skipped guests or browse the full guest list.
            </p>
            <div className="flex items-center gap-2">
              {onResetSkipped && (
                <button
                  onClick={onResetSkipped}
                  className="rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:text-[var(--text-primary)]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-tertiary)' }}
                >
                  Reset Skipped
                </button>
              )}
              <a
                href="/guests"
                className="rounded-lg bg-[#0E61FC] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0A4FD4]"
              >
                Browse Guests
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
