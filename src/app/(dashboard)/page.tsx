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
} from 'lucide-react';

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

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export default function DashboardPage() {
  const [fabHovered, setFabHovered] = useState(false);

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
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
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
              <p
                className="mt-0.5 text-xs font-medium"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {stat.label}
              </p>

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
        <h2
          className="mb-4 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Upcoming Shows
        </h2>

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
