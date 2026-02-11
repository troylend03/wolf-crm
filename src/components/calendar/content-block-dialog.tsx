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
        <div className="relative flex flex-1 flex-col shadow-2xl overflow-hidden" style={{ backgroundColor: 'var(--bg)', borderLeft: '1px solid var(--border-subtle)' }}>
          {/* Header */}
          <div className="flex items-start justify-between p-5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: block.showColor }}
                />
                <h2 className="text-lg font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {block.showName}
                </h2>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                {format(block.date, 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Time */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                <Clock className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Time
                </p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  {block.timeStart} - {block.timeEnd}
                </p>
              </div>
            </div>

            {/* Format */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                <FormatIcon className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide font-medium" style={{ color: 'var(--text-secondary)' }}>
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
              <p className="text-xs uppercase tracking-wide font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Hosts
              </p>
              <div className="flex flex-wrap gap-2">
                {block.hostNames.map((host) => (
                  <div
                    key={host}
                    className="flex items-center gap-2 rounded-lg border px-3 py-2"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
                  >
                    <Avatar name={host} size="sm" />
                    <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{host}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Guest Slots */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs uppercase tracking-wide font-medium flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Users className="w-3.5 h-3.5" />
                  Guest Slots ({block.confirmedGuests.length}/{block.totalSlots})
                </p>
              </div>

              <div className="space-y-2">
                {/* Confirmed guests */}
                {block.confirmedGuests.map((guest) => (
                  <div
                    key={guest.id}
                    className="flex items-center gap-3 rounded-lg border px-3 py-2.5"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
                  >
                    <Avatar name={guest.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm block truncate" style={{ color: 'var(--text-primary)' }}>{guest.name}</span>
                      {guest.xHandle && (
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>@{guest.xHandle}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {guest.xHandle && (
                        <a
                          href={`https://x.com/${guest.xHandle}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md hover:text-[#0E61FC] hover:bg-[#0E61FC]/10 transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                          title={`View @${guest.xHandle} on X`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        className="p-1.5 rounded-md hover:text-[#0E61FC] hover:bg-[#0E61FC]/10 transition-colors"
                        style={{ color: 'var(--text-secondary)' }}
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
                    className="w-full flex items-center gap-3 rounded-lg border border-dashed px-3 py-2.5 hover:border-[#0E61FC]/50 hover:text-[#0E61FC] transition-colors cursor-pointer group"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                  >
                    <div className="h-8 w-8 rounded-full border-2 border-dashed group-hover:border-[#0E61FC]/50 flex items-center justify-center transition-colors" style={{ borderColor: 'var(--border)' }}>
                      <UserPlus className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm">+ Invite Guest</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <p className="text-xs uppercase tracking-wide font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Status
              </p>
              <div className="flex items-center gap-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ContentBlockStatus)}
                  className="flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:border-transparent appearance-none cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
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
              <p className="text-xs uppercase tracking-wide font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Notes
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this content block..."
                rows={4}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:border-transparent resize-none"
                style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-5 flex items-center gap-3" style={{ borderTop: '1px solid var(--border)' }}>
            <button className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2" style={{ '--tw-ring-offset-color': 'var(--bg)' } as React.CSSProperties}>
              <UserPlus className="w-4 h-4" />
              Invite Guest
            </button>
            {canComplete && (
              <button className="flex items-center justify-center gap-2 rounded-lg bg-[#22c55e]/10 border border-[#22c55e]/20 px-4 py-2.5 text-sm font-medium text-[#22c55e] transition-colors hover:bg-[#22c55e]/20 focus:outline-none focus:ring-2 focus:ring-[#22c55e] focus:ring-offset-2" style={{ '--tw-ring-offset-color': 'var(--bg)' } as React.CSSProperties}>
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
