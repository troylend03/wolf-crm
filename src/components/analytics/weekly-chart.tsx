'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from 'recharts';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

interface WeeklyChartProps {
  data: { week: string; guests: number }[];
}

/* ──────────────────────────────────────────────
   Custom Tooltip
   ────────────────────────────────────────────── */

function ChartTooltip({
  active,
  payload,
  label,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-xl px-3 py-2 text-xs shadow-lg"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        color: 'var(--text-primary)',
      }}
    >
      <p className="font-semibold">{label}</p>
      <p style={{ color: 'var(--text-secondary)' }}>
        {payload[0].value} guest{payload[0].value !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Weekly Chart Component
   ────────────────────────────────────────────── */

export default function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
      >
        <XAxis
          dataKey="week"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }}
          allowDecimals={false}
        />
        <Tooltip
          content={<ChartTooltip />}
          cursor={{
            fill: 'var(--bg-hover)',
            radius: 8,
          }}
        />
        <Bar
          dataKey="guests"
          fill="#0E61FC"
          radius={[6, 6, 0, 0]}
          maxBarSize={48}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
