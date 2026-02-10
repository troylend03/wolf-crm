'use client';

import { type LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

export interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  color?: string;
}

/* ──────────────────────────────────────────────
   StatCard Component
   ────────────────────────────────────────────── */

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  color = '#0E61FC',
}: StatCardProps) {
  return (
    <div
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
          backgroundColor: `${color}15`,
          color: color,
        }}
      >
        <Icon size={20} strokeWidth={1.8} />
      </div>

      {/* Value */}
      <p
        className="text-2xl font-bold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        {value}
      </p>

      {/* Label */}
      <p
        className="mt-0.5 text-xs font-medium"
        style={{ color: 'var(--text-tertiary)' }}
      >
        {label}
      </p>

      {/* Trend badge */}
      {trend && (
        <div className="mt-2 flex items-center gap-1">
          {trend.positive ? (
            <TrendingUp size={12} style={{ color: 'var(--success)' }} />
          ) : (
            <TrendingDown size={12} style={{ color: 'var(--danger)' }} />
          )}
          <span
            className="text-xs font-semibold"
            style={{
              color: trend.positive ? 'var(--success)' : 'var(--danger)',
            }}
          >
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
