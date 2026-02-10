'use client';

import { getInitials } from '@/lib/utils';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

export interface CreatorData {
  id: string;
  name: string;
  invitesSent: number;
  responseRate: number;
  fillRate: number;
  avgQuality: number;
  showsHosted: number;
}

interface CreatorScorecardProps {
  creators: CreatorData[];
}

/* ──────────────────────────────────────────────
   Helpers
   ────────────────────────────────────────────── */

function rateColor(rate: number): string {
  if (rate >= 75) return 'var(--success)';
  if (rate >= 50) return 'var(--warning)';
  return 'var(--danger)';
}

/* ──────────────────────────────────────────────
   Creator Scorecard Component
   ────────────────────────────────────────────── */

export function CreatorScorecard({ creators }: CreatorScorecardProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr
            style={{
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            {[
              'Creator',
              'Invites Sent',
              'Response Rate',
              'Fill Rate',
              'Avg Quality',
              'Shows Hosted',
            ].map((header) => (
              <th
                key={header}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {creators.map((creator) => (
            <tr
              key={creator.id}
              style={{
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              {/* Creator */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--accent) 15%, transparent)',
                      color: 'var(--accent)',
                    }}
                  >
                    {getInitials(creator.name)}
                  </div>
                  <span
                    className="font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {creator.name}
                  </span>
                </div>
              </td>

              {/* Invites Sent */}
              <td
                className="px-4 py-3"
                style={{ color: 'var(--text-primary)' }}
              >
                {creator.invitesSent}
              </td>

              {/* Response Rate */}
              <td className="px-4 py-3">
                <span
                  className="font-semibold"
                  style={{ color: rateColor(creator.responseRate) }}
                >
                  {creator.responseRate}%
                </span>
              </td>

              {/* Fill Rate */}
              <td className="px-4 py-3">
                <span
                  className="font-semibold"
                  style={{ color: rateColor(creator.fillRate) }}
                >
                  {creator.fillRate}%
                </span>
              </td>

              {/* Avg Quality */}
              <td
                className="px-4 py-3"
                style={{ color: 'var(--text-primary)' }}
              >
                {creator.avgQuality.toFixed(1)}
              </td>

              {/* Shows Hosted */}
              <td
                className="px-4 py-3"
                style={{ color: 'var(--text-primary)' }}
              >
                {creator.showsHosted}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
