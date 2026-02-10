'use client';

import { MessageSquare, Mail, Phone, RefreshCw } from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatRelative } from '@/lib/utils';
import type { InviteChannel, InviteStatus } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface InviteCardData {
  id: string;
  guestName: string;
  guestHandle: string;
  showName: string;
  showColor: string;
  channel: InviteChannel;
  status: InviteStatus;
  sentAt: string;
  followUpCount: number;
}

interface InviteCardProps {
  invite: InviteCardData;
  onFollowUp?: (inviteId: string) => void;
}

// ─── Channel Icon Map ─────────────────────────────────────────────────────────

const CHANNEL_ICON: Partial<Record<InviteChannel, typeof MessageSquare>> = {
  dm: MessageSquare,
  x_dm: MessageSquare,
  email: Mail,
  phone: Phone,
  text: Phone,
  in_person: Phone,
  self_scheduled: RefreshCw,
};

const CHANNEL_LABEL: Partial<Record<InviteChannel, string>> = {
  dm: 'DM',
  x_dm: 'X DM',
  email: 'Email',
  phone: 'Phone',
  text: 'Text',
  in_person: 'In Person',
  self_scheduled: 'Self-Scheduled',
};

// ─── Component ────────────────────────────────────────────────────────────────

export function InviteCard({ invite, onFollowUp }: InviteCardProps) {
  const ChannelIcon = CHANNEL_ICON[invite.channel] ?? MessageSquare;
  const showFollowUp =
    invite.status === 'sent' ||
    invite.status === 'delivered' ||
    invite.status === 'no_response';

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 transition-colors hover:border-[var(--border)]">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <Avatar name={invite.guestName} size="sm" />

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Name + handle row */}
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-[var(--text-primary)]">
              {invite.guestName}
            </span>
            <span className="shrink-0 text-xs text-[var(--text-tertiary)]">
              @{invite.guestHandle}
            </span>
          </div>

          {/* Show name with color dot */}
          <div className="mt-1 flex items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: invite.showColor }}
            />
            <span className="truncate text-xs text-[var(--text-secondary)]">
              {invite.showName}
            </span>
          </div>

          {/* Meta row: channel, status, date */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {/* Channel */}
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
              <ChannelIcon className="h-3 w-3" />
              {CHANNEL_LABEL[invite.channel] ?? invite.channel}
            </span>

            <span className="text-[var(--border)]">&middot;</span>

            {/* Status badge */}
            <StatusBadge status={invite.status} />

            <span className="text-[var(--border)]">&middot;</span>

            {/* Sent date */}
            <span className="text-xs text-[var(--text-tertiary)]">
              {formatRelative(invite.sentAt)}
            </span>

            {/* Follow-up count */}
            {invite.followUpCount > 0 && (
              <>
                <span className="text-[var(--border)]">&middot;</span>
                <span className="text-xs text-[#f59e0b]">
                  {invite.followUpCount} follow-up{invite.followUpCount > 1 ? 's' : ''}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Follow-up action */}
        {showFollowUp && onFollowUp && (
          <button
            onClick={() => onFollowUp(invite.id)}
            className="shrink-0 rounded-lg border border-[var(--border)] bg-transparent px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[#444444] hover:text-[var(--text-primary)]"
          >
            Follow Up
          </button>
        )}
      </div>
    </div>
  );
}
