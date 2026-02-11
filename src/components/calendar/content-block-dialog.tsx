'use client';

import { useState, useEffect } from 'react';
import { X, Radio, Video, Mic, UserPlus, CheckCircle, Clock, Users, ExternalLink, MessageSquare, Scissors } from 'lucide-react';
import { format } from 'date-fns';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import type { ShowFormat, ContentBlockStatus } from '@/types';
import type { ContentBlockCardData } from './content-block-card';

interface ContentBlockDialogProps {
  block: ContentBlockCardData | null;
  open: boolean;
  onClose: () => void;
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

const STATUS_OPTIONS: ContentBlockStatus[] = [
  'needs_guests',
  'partially_filled',
  'scheduled',
  'live',
  'completed',
  'clipping',
  'published',
];

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function ContentBlockDialog({ block, open, onClose }: ContentBlockDialogProps) {
  const [status, setStatus] = useState<ContentBlockStatus>('needs_guests');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (block) {
      setStatus(block.status);
      setNotes(block.notes || '');
    }
  }, [block]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !block) return null;

  const FormatIcon = FORMAT_ICONS[block.format];
  const emptySlots = Math.max(0, block.totalSlots - block.confirmedGuests.length);
  const canComplete = status !== 'completed' && status !== 'published';

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md flex">
        <div className="relative flex flex-1 flex-col bg-[var(--bg)] border-l border-[var(--border-subtle)] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between p-5 border-b border-[var(--border-subtle)]">
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: block.showColor }}
                />
                <h2 className="text-lg font-semibold text-[var(--text-primary)] truncate">
                  {block.showName}
                </h2>
              </div>
              <p className="text-sm text-[#a1a1aa]">
                {format(block.date, 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#71717a] hover:text-white hover:bg-[#1a1a1a] transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Time */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#111111] border border-[#262626]">
                <Clock className="w-4 h-4 text-[#a1a1aa]" />
              </div>
              <div>
                <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium">
                  Time
                </p>
                <p className="text-sm text-white">
                  {block.timeStart} - {block.timeEnd}
                </p>
              </div>
            </div>

            {/* Format */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#111111] border border-[#262626]">
                <FormatIcon className="w-4 h-4 text-[#a1a1aa]" />
              </div>
              <div>
                <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium">
                  Format
                </p>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium mt-0.5"
                  style={{
                    backgroundColor: `${block.showColor}15`,
                    color: block.showColor,
                  }}
                >
                  <FormatIcon className="w-3 h-3" />
                  {FORMAT_LABELS[block.format]}
                </span>
              </div>
            </div>

            {/* Hosts */}
            <div>
              <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium mb-2">
                Hosts
              </p>
              <div className="flex flex-wrap gap-2">
                {block.hostNames.map((host) => (
                  <div
                    key={host}
                    className="flex items-center gap-2 rounded-lg bg-[#111111] border border-[#262626] px-3 py-2"
                  >
                    <Avatar name={host} size="sm" />
                    <span className="text-sm text-white">{host}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Guest Slots */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Guest Slots ({block.confirmedGuests.length}/{block.totalSlots})
                </p>
              </div>

              <div className="space-y-2">
                {/* Confirmed guests */}
                {block.confirmedGuests.map((guest) => (
                  <div
                    key={guest.id}
                    className="flex items-center gap-3 rounded-lg bg-[#111111] border border-[#262626] px-3 py-2.5"
                  >
                    <Avatar name={guest.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-white block truncate">{guest.name}</span>
                      {guest.xHandle && (
                        <span className="text-xs text-[#71717a]">@{guest.xHandle}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {guest.xHandle && (
                        <a
                          href={`https://x.com/${guest.xHandle}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-[#71717a] hover:text-[#0E61FC] hover:bg-[#0E61FC]/10 transition-colors"
                          title={`View @${guest.xHandle} on X`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        className="p-1.5 rounded-md text-[#71717a] hover:text-[#0E61FC] hover:bg-[#0E61FC]/10 transition-colors"
                        title={`Send DM to ${guest.name}`}
                        onClick={() => {/* DM placeholder */}}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-medium text-[#22c55e] bg-[#22c55e]/10 rounded-full px-2 py-0.5">
                        Confirmed
                      </span>
                    </div>
                  </div>
                ))}

                {/* Empty slots */}
                {Array.from({ length: emptySlots }).map((_, i) => (
                  <button
                    key={`empty-${i}`}
                    className="w-full flex items-center gap-3 rounded-lg border border-dashed border-[#333333] px-3 py-2.5 text-[#71717a] hover:border-[#0E61FC]/50 hover:text-[#0E61FC] transition-colors cursor-pointer group"
                  >
                    <div className="h-8 w-8 rounded-full border-2 border-dashed border-[#333333] group-hover:border-[#0E61FC]/50 flex items-center justify-center transition-colors">
                      <UserPlus className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm">+ Invite Guest</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium mb-2">
                Status
              </p>
              <div className="flex items-center gap-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ContentBlockStatus)}
                  className="flex-1 rounded-lg bg-[#111111] border border-[#262626] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:border-transparent appearance-none cursor-pointer"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {formatStatusLabel(opt)}
                    </option>
                  ))}
                </select>
                <StatusBadge status={status} />
              </div>
            </div>

            {/* Notes */}
            <div>
              <p className="text-xs text-[#71717a] uppercase tracking-wide font-medium mb-2">
                Notes
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this content block..."
                rows={4}
                className="w-full rounded-lg bg-[#111111] border border-[#262626] px-3 py-2 text-sm text-white placeholder:text-[#71717a]/60 focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-[#262626] p-5 flex items-center gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]">
              <UserPlus className="w-4 h-4" />
              Invite Guest
            </button>
            {canComplete && (
              <button className="flex items-center justify-center gap-2 rounded-lg bg-[#22c55e]/10 border border-[#22c55e]/20 px-4 py-2.5 text-sm font-medium text-[#22c55e] transition-colors hover:bg-[#22c55e]/20 focus:outline-none focus:ring-2 focus:ring-[#22c55e] focus:ring-offset-2 focus:ring-offset-[#0a0a0a]">
                <CheckCircle className="w-4 h-4" />
                Mark Completed
              </button>
            )}
            {(status === 'completed' || status === 'clipping' || status === 'published') && (
              <a
                href="https://forms.wolf.financial/clipping-request"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg bg-[#a855f7]/10 border border-[#a855f7]/20 px-4 py-2.5 text-sm font-medium text-[#a855f7] transition-colors hover:bg-[#a855f7]/20"
              >
                <Scissors className="w-4 h-4" />
                Request Clip
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
