"use client";

import { Mic, Video, Film, Users, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContentBlock, Show, Invite } from "@/types";

interface ContentBlockCardProps {
  block: ContentBlock;
  show: Show | null;
  invites: Invite[];
  onClick: () => void;
}

const formatIcons: Record<string, React.ElementType> = {
  spaces: Mic,
  livestream: Video,
  recording: Film,
};

const statusDotColors: Record<string, string> = {
  needs_guests: "bg-red-500",
  partially_filled: "bg-yellow-500",
  scheduled: "bg-blue-500",
  live: "bg-green-500",
  completed: "bg-zinc-500",
  clipping: "bg-purple-500",
  published: "bg-emerald-500",
};

function formatBlockTime(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function isWithin24Hours(block: ContentBlock): boolean {
  if (!block.timeStart) return false;
  const start = new Date(block.timeStart);
  const now = new Date();
  const diffMs = start.getTime() - now.getTime();
  return diffMs > 0 && diffMs < 24 * 60 * 60 * 1000;
}

export function ContentBlockCard({
  block,
  show,
  invites,
  onClick,
}: ContentBlockCardProps) {
  const FormatIcon = formatIcons[show?.format || ""] || Mic;
  const dotColor = statusDotColors[block.status || ""] || "bg-zinc-500";

  const confirmedGuests = invites.filter(
    (inv) => inv.contentBlockId === block.id && inv.status === "confirmed"
  ).length;
  const totalSlots = block.guestSlotsTotal || 0;
  const hasOpenSlots = confirmedGuests < totalSlots;
  const urgent = isWithin24Hours(block) && hasOpenSlots;

  const showColor = show?.color || "#0E61FC";

  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex w-full flex-col gap-1.5 rounded-lg border-l-[3px] bg-bg-card p-2.5 text-left transition-colors hover:bg-bg-elevated",
        urgent
          ? "border border-orange-500/50 border-l-[3px]"
          : "border border-border-subtle border-l-[3px]"
      )}
      style={{ borderLeftColor: showColor }}
    >
      {/* Time + Format icon */}
      <div className="flex items-center gap-1.5">
        <FormatIcon size={12} className="shrink-0 text-text-muted" />
        <span className="text-xs font-medium text-text-secondary">
          {formatBlockTime(block.timeStart)}
        </span>
        {urgent && (
          <AlertTriangle size={12} className="ml-auto shrink-0 text-orange-500" />
        )}
      </div>

      {/* Show name */}
      <p className="truncate text-sm font-medium text-text-primary">
        {show?.name || block.title || "Untitled"}
      </p>

      {/* Bottom row: guest count + status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-text-muted">
          <Users size={11} />
          <span>
            {confirmedGuests}/{totalSlots} guests
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={cn("inline-block h-2 w-2 rounded-full", dotColor)} />
          <span className="text-[10px] capitalize text-text-muted">
            {(block.status || "").replace(/_/g, " ")}
          </span>
        </div>
      </div>

      {/* Guest fill bar */}
      {totalSlots > 0 && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-border-subtle">
          <div
            className="h-full rounded-full bg-wolf-blue transition-all"
            style={{
              width: `${Math.min((confirmedGuests / totalSlots) * 100, 100)}%`,
            }}
          />
        </div>
      )}
    </button>
  );
}
