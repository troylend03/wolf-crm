"use client";

import { useState, useMemo } from "react";
import {
  Send,
  Star,
  TrendingUp,
  Clock,
  Check,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatFollowerCount } from "@/lib/utils";
import { rankGuests } from "@/lib/scoring";
import { Avatar } from "@/components/shared/avatar";
import { DmComposer } from "./dm-composer";
import type { Guest, ContentBlock, Show, Invite, User as UserType } from "@/types";

interface SuggestedGuestsProps {
  guests: Guest[];
  contentBlock: ContentBlock;
  show: Show;
  existingInvites: Invite[];
  users: UserType[];
  currentUser: UserType | null;
}

export function SuggestedGuests({
  guests,
  contentBlock,
  show,
  existingInvites,
  users,
  currentUser,
}: SuggestedGuestsProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  // Build a set of already-invited guest IDs for quick lookup
  const invitedGuestIds = useMemo(() => {
    const ids = new Set<string>();
    for (const invite of existingInvites) {
      if (invite.guestId) ids.add(invite.guestId);
    }
    return ids;
  }, [existingInvites]);

  // Rank guests using the scoring algorithm with show category context
  const rankedGuests = useMemo(() => {
    // Filter out paused guests
    const eligible = guests.filter(
      (g) => g.lifecycleStage !== "paused" || (g.pauseUntil && new Date(g.pauseUntil) < new Date())
    );
    return rankGuests(eligible, {
      showCategoryTags: show.format ? [show.format] : undefined,
    });
  }, [guests, show]);

  function handleInviteClick(guest: Guest) {
    setSelectedGuest(guest);
    setComposerOpen(true);
  }

  function handleComposerSent() {
    setComposerOpen(false);
    setSelectedGuest(null);
  }

  function getScoreColor(score: number): string {
    if (score >= 75) return "text-green-400 bg-green-950";
    if (score >= 50) return "text-yellow-400 bg-yellow-950";
    if (score >= 25) return "text-orange-400 bg-orange-950";
    return "text-red-400 bg-red-950";
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Suggested Guests for{" "}
            <span className="text-wolf-blue">
              {contentBlock.title || "Untitled"}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            {rankedGuests.length} guests ranked by relevance score
          </p>
        </div>
      </div>

      {/* Guest list */}
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-300px)]">
        {rankedGuests.length === 0 ? (
          <div className="rounded-lg border border-border-subtle bg-bg-card p-8 text-center">
            <User className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
            <p className="text-sm text-text-muted">
              No eligible guests found. Add guests to the CRM to see
              suggestions.
            </p>
          </div>
        ) : (
          rankedGuests.map((guest) => {
            const isInvited = invitedGuestIds.has(guest.id);
            const inviteForGuest = existingInvites.find(
              (inv) => inv.guestId === guest.id
            );

            const scoreBreakdown = [
              `Category: ${guest.score.categoryMatch}/30`,
              `Quality: ${guest.score.qualityPoints}/25`,
              `Recency: ${guest.score.recencyPoints}/20`,
              `Response: ${guest.score.responsePoints}/15`,
              `Followers: ${guest.score.followerPoints}/10`,
            ].join(" | ");

            return (
              <div
                key={guest.id}
                className={cn(
                  "flex items-center gap-4 rounded-lg border bg-bg-card p-4 transition-colors",
                  isInvited
                    ? "border-border-subtle opacity-70"
                    : "border-border-subtle hover:border-border-emphasis"
                )}
              >
                {/* Avatar */}
                <Avatar
                  src={guest.profileImageUrl}
                  name={guest.name || "?"}
                  size="lg"
                />

                {/* Guest info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {guest.name || "Unknown"}
                    </p>
                    {guest.xHandle && (
                      <span className="text-xs text-text-muted">
                        @{guest.xHandle}
                      </span>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {guest.categoryTags?.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                    {(guest.categoryTags?.length ?? 0) > 4 && (
                      <span className="text-[10px] text-text-muted">
                        +{(guest.categoryTags?.length ?? 0) - 4} more
                      </span>
                    )}
                  </div>

                  {/* Meta row */}
                  <div className="mt-1.5 flex items-center gap-4 text-xs text-text-muted">
                    {guest.followerCount != null && guest.followerCount > 0 && (
                      <span className="flex items-center gap-1">
                        <TrendingUp size={11} />
                        {formatFollowerCount(guest.followerCount)}
                      </span>
                    )}
                    {guest.lastAppearanceDate && (
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        Last: {formatDate(guest.lastAppearanceDate)}
                      </span>
                    )}
                    {!guest.lastAppearanceDate && (
                      <span className="flex items-center gap-1 text-green-400">
                        <Star size={11} />
                        New guest
                      </span>
                    )}
                  </div>
                </div>

                {/* Score badge */}
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                    getScoreColor(guest.score.totalScore)
                  )}
                  title={scoreBreakdown}
                >
                  {guest.score.totalScore}
                </div>

                {/* Invite button / status */}
                <div className="shrink-0">
                  {isInvited ? (
                    <span className="flex items-center gap-1.5 rounded-lg bg-bg-elevated px-3 py-2 text-xs font-medium text-text-muted">
                      <Check size={14} className="text-green-400" />
                      {inviteForGuest?.status === "confirmed"
                        ? "Confirmed"
                        : inviteForGuest?.status === "declined"
                        ? "Declined"
                        : "Invited"}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleInviteClick(guest)}
                      className="flex items-center gap-1.5 rounded-lg bg-wolf-blue px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-wolf-blue-hover"
                    >
                      <Send size={14} />
                      Invite
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DM Composer Dialog */}
      {selectedGuest && (
        <DmComposer
          guest={selectedGuest}
          contentBlock={contentBlock}
          show={show}
          open={composerOpen}
          onOpenChange={setComposerOpen}
          onSent={handleComposerSent}
          users={users}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
