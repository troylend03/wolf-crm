'use client';

import { Radio, Video, Mic } from 'lucide-react';
import type { ShowFormat, ContentBlockStatus, ContentBlockGuest } from '@/types';

export interface ContentBlockCardData {
  id: string;
  showName: string;
  showColor: string;
  format: ShowFormat;
  date: Date;
  timeStart: string;
  timeEnd: string;
  hostNames: string[];
  confirmedGuests: ContentBlockGuest[];
  totalSlots: number;
  status: ContentBlockStatus;
  notes?: string;
}

interface ContentBlockCardProps {
  block: ContentBlockCardData;
  onClick: (blockId: string) => void;
}

const FORMAT_ICONS: Record<ShowFormat, typeof Radio> = {
  spaces: Radio,
  livestream: Video,
  recording: Mic,
};

const FORMAT_LABELS: Record<ShowFormat, string> = {
  spaces: 'Spaces',
  livestream: 'Livestream',
  recording: 'Recording',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function isWithin24Hours(date: Date): boolean {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  return diffMs > 0 && diffMs < 24 * 60 * 60 * 1000;
}

export function ContentBlockCard({ block, onClick }: ContentBlockCardProps) {
  const FormatIcon = FORMAT_ICONS[block.format];
  const urgent = block.status === 'needs_guests' && isWithin24Hours(block.date);

  return (
    <button
      onClick={() => onClick(block.id)}
      className={`group w-full text-left rounded-lg bg-[var(--bg-secondary)] border transition-all hover:bg-[var(--bg-hover)] cursor-pointer ${
        urgent
          ? 'border-[#f59e0b]/60 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
          : 'border-[var(--border-subtle)] hover:border-[var(--border)]'
      }`}
      style={{ borderLeftWidth: '3px', borderLeftColor: block.showColor }}
    >
      <div className="p-2.5">
        {/* Time */}
        <p className="text-[11px] text-[var(--text-tertiary)] mb-1">
          {block.timeStart} - {block.timeEnd}
        </p>

        {/* Show name */}
        <p className="text-sm font-medium text-[var(--text-primary)] truncate mb-1.5 group-hover:text-[var(--text-primary)]/90">
          {block.showName}
        </p>

        {/* Format badge */}
        <div className="flex items-center gap-1 mb-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: `${block.showColor}15`,
              color: block.showColor,
            }}
          >
            <FormatIcon className="w-2.5 h-2.5" />
            {FORMAT_LABELS[block.format]}
          </span>
        </div>

        {/* Guest count + mini avatars */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {block.confirmedGuests.length > 0 ? (
              <div className="flex -space-x-1.5">
                {block.confirmedGuests.slice(0, 3).map((guest) => (
                  <div
                    key={guest.id}
                    className="h-5 w-5 rounded-full bg-[var(--border-subtle)] border border-[var(--bg-secondary)] flex items-center justify-center"
                    title={guest.name}
                  >
                    <span className="text-[8px] font-medium text-[var(--text-secondary)]">
                      {getInitials(guest.name)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
            <span className="text-[11px] text-[var(--text-tertiary)]">
              {block.confirmedGuests.length}/{block.totalSlots} guests
            </span>
          </div>

          {/* Status dot */}
          {block.status === 'needs_guests' && (
            <span className="h-2 w-2 rounded-full bg-[#f59e0b] animate-pulse" />
          )}
          {block.status === 'completed' && (
            <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
          )}
          {block.status === 'scheduled' && (
            <span className="h-2 w-2 rounded-full bg-[#0E61FC]" />
          )}
          {block.status === 'partially_filled' && (
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
          )}
        </div>
      </div>
    </button>
  );
}
