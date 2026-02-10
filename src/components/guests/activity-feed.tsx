"use client";

import { useState, useMemo } from "react";
import {
  Send,
  MessageSquare,
  Users,
  Calendar,
  Star,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { formatRelativeTime, getRatingEmoji } from "@/lib/utils";
import type {
  Interaction,
  Invite,
  Appearance,
  User,
  ContentBlock,
  Show,
} from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ActivityFeedProps {
  interactions: Interaction[];
  invites: Invite[];
  appearances: Appearance[];
  users: User[];
  contentBlocks: ContentBlock[];
  shows: Show[];
  maxItems?: number;
}

interface ActivityEntry {
  id: string;
  type: "interaction" | "invite" | "appearance";
  timestamp: Date;
  icon: React.ElementType;
  iconColor: string;
  description: string;
  userName: string | null;
  detail?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ActivityFeed({
  interactions,
  invites,
  appearances,
  users,
  contentBlocks,
  shows,
  maxItems = 20,
}: ActivityFeedProps) {
  const [showAll, setShowAll] = useState(false);

  // Build lookup maps
  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const blockMap = useMemo(() => {
    const map = new Map<string, ContentBlock>();
    contentBlocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [contentBlocks]);

  const showMap = useMemo(() => {
    const map = new Map<string, Show>();
    shows.forEach((s) => map.set(s.id, s));
    return map;
  }, [shows]);

  // Resolve show name from a content block ID
  function resolveShowName(contentBlockId: string | null): string {
    if (!contentBlockId) return "Unknown Show";
    const block = blockMap.get(contentBlockId);
    if (!block) return "Unknown Show";
    if (block.showId) {
      const show = showMap.get(block.showId);
      if (show) return show.name || "Unnamed Show";
    }
    return block.title || "Unnamed Block";
  }

  // Resolve user name
  function resolveUserName(userId: string | null): string | null {
    if (!userId) return null;
    const user = userMap.get(userId);
    return user?.name || null;
  }

  // Build unified activity list
  const entries = useMemo<ActivityEntry[]>(() => {
    const all: ActivityEntry[] = [];

    // Interactions
    interactions.forEach((ix) => {
      let icon: React.ElementType = MessageSquare;
      let iconColor = "text-zinc-400";
      const description = ix.content || "Interaction recorded";

      if (ix.type === "invite_sent") {
        icon = Send;
        iconColor = "text-blue-400";
      } else if (ix.type === "follow_up") {
        icon = MessageSquare;
        iconColor = "text-cyan-400";
      } else if (ix.type === "note") {
        icon = MessageSquare;
        iconColor = "text-zinc-400";
      } else if (ix.type === "response") {
        icon = MessageSquare;
        iconColor = "text-green-400";
      }

      all.push({
        id: `ix-${ix.id}`,
        type: "interaction",
        timestamp: ix.createdAt ? new Date(ix.createdAt) : new Date(),
        icon,
        iconColor,
        description,
        userName: resolveUserName(ix.userId),
      });
    });

    // Invites
    invites.forEach((inv) => {
      const showName = resolveShowName(inv.contentBlockId);
      const channel = inv.channel
        ? inv.channel.replace(/_/g, " ")
        : "DM";

      all.push({
        id: `inv-${inv.id}`,
        type: "invite",
        timestamp: inv.sentAt
          ? new Date(inv.sentAt)
          : inv.createdAt
          ? new Date(inv.createdAt)
          : new Date(),
        icon: Send,
        iconColor: "text-[#0E61FC]",
        description: `Invited to ${showName} via ${channel}`,
        userName: resolveUserName(inv.invitedByUserId),
        detail: inv.status
          ? `Status: ${inv.status.replace(/_/g, " ")}`
          : undefined,
      });
    });

    // Appearances
    appearances.forEach((app) => {
      const showName = resolveShowName(app.contentBlockId);
      const rating = app.quickRating
        ? ` ${getRatingEmoji(app.quickRating)}`
        : "";

      all.push({
        id: `app-${app.id}`,
        type: "appearance",
        timestamp: app.createdAt ? new Date(app.createdAt) : new Date(),
        icon: Users,
        iconColor: "text-green-400",
        description: `Appeared on ${showName}${rating}`,
        userName: resolveUserName(app.taggedByUserId),
        detail: app.notes || undefined,
      });
    });

    // Sort by timestamp descending (most recent first)
    all.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return all;
  }, [interactions, invites, appearances]);

  const displayedEntries = showAll ? entries : entries.slice(0, maxItems);
  const hasMore = entries.length > maxItems && !showAll;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 py-12">
        <Calendar className="mb-3 h-10 w-10 text-zinc-600" />
        <p className="text-sm text-text-muted">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-[17px] top-2 bottom-2 w-px bg-zinc-800" />

        <div className="flex flex-col gap-0">
          {displayedEntries.map((entry) => (
            <div
              key={entry.id}
              className="group relative flex items-start gap-3 py-3 pl-0"
            >
              {/* Icon circle */}
              <div
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-bg-card ${entry.iconColor}`}
              >
                <entry.icon size={14} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <p className="text-sm text-text-primary leading-snug">
                  {entry.description}
                </p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-text-muted">
                  {entry.userName && (
                    <>
                      <span>{entry.userName}</span>
                      <span>&middot;</span>
                    </>
                  )}
                  <span>{formatRelativeTime(entry.timestamp)}</span>
                </div>
                {entry.detail && (
                  <p className="mt-1 text-xs text-text-muted">{entry.detail}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {hasMore && (
        <button
          onClick={() => setShowAll(true)}
          className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-border-subtle py-2 text-sm text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
        >
          <ChevronDown size={14} />
          Show {entries.length - maxItems} more
        </button>
      )}
    </div>
  );
}
