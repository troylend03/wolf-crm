"use client";

import {
  Send,
  Mail,
  Phone,
  MessageSquare,
  Clock,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { Avatar } from "@/components/shared/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Invite, Guest, ContentBlock, Show } from "@/types";

interface InviteCardProps {
  invite: Invite;
  guest: Guest | null;
  contentBlock: ContentBlock | null;
  show: Show | null;
}

const channelIcons: Record<string, React.ElementType> = {
  x_dm: MessageSquare,
  email: Mail,
  text: Send,
  in_person: Phone,
  self_scheduled: Check,
};

const channelLabels: Record<string, string> = {
  x_dm: "X DM",
  email: "Email",
  text: "Text",
  in_person: "In Person",
  self_scheduled: "Self-Scheduled",
};

const statusColors: Record<string, string> = {
  confirmed: "text-green-400",
  declined: "text-red-400",
  sent: "text-blue-400",
  delivered: "text-cyan-400",
  read: "text-yellow-400",
  responded: "text-purple-400",
  no_response: "text-orange-400",
  draft: "text-zinc-400",
};

const statusIcons: Record<string, React.ElementType> = {
  confirmed: Check,
  declined: X,
  sent: Send,
  no_response: AlertCircle,
};

export function InviteCard({
  invite,
  guest,
  contentBlock,
  show,
}: InviteCardProps) {
  const ChannelIcon = channelIcons[invite.channel ?? "x_dm"] ?? MessageSquare;
  const channelLabel = channelLabels[invite.channel ?? "x_dm"] ?? "Unknown";
  const StatusIcon = statusIcons[invite.status ?? "draft"];

  return (
    <div className="flex items-center gap-4 rounded-lg border border-border-subtle bg-bg-card p-4 transition-colors hover:border-border-emphasis">
      {/* Guest avatar + name */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Avatar
          src={guest?.profileImageUrl}
          name={guest?.name || "Unknown"}
          size="md"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text-primary">
            {guest?.name || "Unknown Guest"}
          </p>
          {guest?.xHandle && (
            <p className="text-xs text-text-muted">@{guest.xHandle}</p>
          )}
        </div>
      </div>

      {/* Channel icon + label */}
      <div className="flex shrink-0 items-center gap-1.5 text-xs text-text-muted">
        <ChannelIcon size={14} />
        <span>{channelLabel}</span>
      </div>

      {/* Status badge */}
      <div className="shrink-0">
        <StatusBadge status={invite.status ?? "draft"} variant="invite" />
      </div>

      {/* Sent date */}
      <div className="shrink-0 text-right">
        {invite.sentAt && (
          <p className="text-xs text-text-muted">
            {formatRelativeTime(invite.sentAt)}
          </p>
        )}
      </div>

      {/* Follow-up count */}
      {(invite.followUpCount ?? 0) > 0 && (
        <div
          className="flex shrink-0 items-center gap-1 rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-muted"
          title={`${invite.followUpCount} follow-up${(invite.followUpCount ?? 0) > 1 ? "s" : ""} sent`}
        >
          <Clock size={10} />
          {invite.followUpCount}x
        </div>
      )}
    </div>
  );
}
