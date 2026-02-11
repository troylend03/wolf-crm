'use client';

import dynamic from 'next/dynamic';
import {
  Users,
  UserPlus,
  Mic2,
  BarChart3,
  MessageSquare,
  Star,
  Trophy,
} from 'lucide-react';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { StatCard } from '@/components/analytics/stats-cards';
import {
  CreatorScorecard,
  type CreatorData,
} from '@/components/analytics/creator-scorecard';
import type { GuestLifecycleStage } from '@/types';

/* ──────────────────────────────────────────────
   Dynamic chart import (no SSR)
   ────────────────────────────────────────────── */

const RechartsChart = dynamic(
  () => import('@/components/analytics/weekly-chart'),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-64 animate-pulse rounded-2xl"
        style={{ background: 'var(--bg-secondary)' }}
      />
    ),
  },
);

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
];

const FUNNEL_STAGES: {
  stage: GuestLifecycleStage;
  label: string;
  count: number;
  color: string;
}[] = [
  { stage: 'prospect', label: 'Prospect', count: 127, color: '#0E61FC' },
  { stage: 'contacted', label: 'Contacted', count: 98, color: '#5AC8FA' },
  { stage: 'responded', label: 'Responded', count: 64, color: '#34C759' },
  { stage: 'appeared', label: 'Appeared', count: 38, color: '#FF9F0A' },
  { stage: 'retained', label: 'Retained', count: 22, color: '#AF52DE' },
  { stage: 'advocate', label: 'Advocate', count: 8, color: '#FF375F' },
];

const WEEKLY_DATA = [
  { week: 'W1', guests: 5 },
  { week: 'W2', guests: 8 },
  { week: 'W3', guests: 6 },
  { week: 'W4', guests: 12 },
  { week: 'W5', guests: 9 },
  { week: 'W6', guests: 14 },
  { week: 'W7', guests: 11 },
  { week: 'W8', guests: 16 },
];

const CREATORS: CreatorData[] = [
  {
    id: '1',
    name: 'Scott (Wolf)',
    invitesSent: 84,
    responseRate: 76,
    fillRate: 88,
    avgQuality: 8.4,
    showsHosted: 24,
  },
  {
    id: '2',
    name: 'Troy Lendman',
    invitesSent: 62,
    responseRate: 68,
    fillRate: 72,
    avgQuality: 7.9,
    showsHosted: 18,
  },
  {
    id: '3',
    name: 'Jake Crypto',
    invitesSent: 41,
    responseRate: 54,
    fillRate: 60,
    avgQuality: 7.2,
    showsHosted: 12,
  },
];

const TOP_APPEARANCES = [
  { name: 'Dan Niles', count: 12 },
  { name: 'Raoul Pal', count: 9 },
  { name: 'Scott Melker', count: 8 },
  { name: 'Anthony Pompliano', count: 7 },
  { name: 'Gareth Soloway', count: 6 },
];

const HIGHEST_RATED = [
  { name: 'Dan Niles', rating: 9.6 },
  { name: 'Layah Heilpern', rating: 9.4 },
  { name: 'Raoul Pal', rating: 9.2 },
  { name: 'Credible Crypto', rating: 9.0 },
  { name: 'Wendy O', rating: 8.8 },
];

/* ──────────────────────────────────────────────
   Analytics Page
   ────────────────────────────────────────────── */

export default function AnalyticsPage() {
  const maxFunnelCount = FUNNEL_STAGES[0].count;

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div>
        <h1
          className="text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: 'var(--text-primary)' }}
        >
          Analytics
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Track guest engagement, show performance, and creator metrics.
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* ── Guest Lifecycle Funnel ── */}
      <section
        className="rounded-2xl p-6"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <h2
          className="mb-5 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          <div className="flex items-center gap-1.5">
            <span>Guest Lifecycle Funnel</span>
            <InfoTooltip text="Guest pipeline from first contact to loyal advocate. Each bar = guests at that stage." />
          </div>
        </h2>
        <div className="space-y-3">
          {FUNNEL_STAGES.map((stage) => {
            const pct = (stage.count / maxFunnelCount) * 100;
            return (
              <div key={stage.stage} className="flex items-center gap-4">
                <span
                  className="w-24 shrink-0 text-sm font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {stage.label}
                </span>
                <div className="flex-1">
                  <div
                    className="h-8 overflow-hidden rounded-lg"
                    style={{ backgroundColor: 'var(--bg-hover)' }}
                  >
                    <div
                      className="flex h-full items-center rounded-lg px-3 transition-all duration-700"
                      style={{
                        width: `${Math.max(pct, 8)}%`,
                        backgroundColor: stage.color,
                      }}
                    >
                      <span className="text-xs font-bold text-white">
                        {stage.count}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Network Growth Chart ── */}
      <section
        className="rounded-2xl p-6"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <h2
          className="mb-5 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Network Growth
        </h2>
        <RechartsChart data={WEEKLY_DATA} />
      </section>

      {/* ── Creator Scorecard ── */}
      <section
        className="rounded-2xl p-6"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <h2
          className="mb-5 text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          <div className="flex items-center gap-1.5">
            <span>Creator Scorecard</span>
            <InfoTooltip text="Team member performance. Who's booking the most guests with the best response rates." />
          </div>
        </h2>
        <CreatorScorecard creators={CREATORS} />
      </section>

      {/* ── Top Guests: Appearances + Rated ── */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Most Appearances */}
        <section
          className="rounded-2xl p-6"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <Trophy size={18} style={{ color: 'var(--accent)' }} />
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Most Appearances
            </h2>
          </div>
          <div className="space-y-3">
            {TOP_APPEARANCES.map((guest, idx) => (
              <div
                key={guest.name}
                className="flex items-center gap-3"
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor:
                      idx === 0
                        ? '#FFD60A'
                        : idx === 1
                          ? '#C0C0C0'
                          : idx === 2
                            ? '#CD7F32'
                            : 'var(--bg-hover)',
                    color:
                      idx < 3
                        ? '#1d1d1f'
                        : 'var(--text-tertiary)',
                  }}
                >
                  {idx + 1}
                </span>
                <span
                  className="flex-1 text-sm font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {guest.name}
                </span>
                <span
                  className="text-sm font-semibold"
                  style={{ color: 'var(--accent)' }}
                >
                  {guest.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Highest Rated */}
        <section
          className="rounded-2xl p-6"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <Star size={18} style={{ color: '#FF9F0A' }} />
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Highest Rated
            </h2>
          </div>
          <div className="space-y-3">
            {HIGHEST_RATED.map((guest, idx) => (
              <div
                key={guest.name}
                className="flex items-center gap-3"
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor:
                      idx === 0
                        ? '#FFD60A'
                        : idx === 1
                          ? '#C0C0C0'
                          : idx === 2
                            ? '#CD7F32'
                            : 'var(--bg-hover)',
                    color:
                      idx < 3
                        ? '#1d1d1f'
                        : 'var(--text-tertiary)',
                  }}
                >
                  {idx + 1}
                </span>
                <span
                  className="flex-1 text-sm font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {guest.name}
                </span>
                <span
                  className="text-sm font-semibold"
                  style={{ color: '#FF9F0A' }}
                >
                  {guest.rating.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
