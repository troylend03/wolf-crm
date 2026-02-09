"use client";

import { useState, useMemo } from "react";
import {
  Clock,
  Users as UsersIcon,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatTime } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SuggestedGuests } from "./suggested-guests";
import type { ContentBlock, Show, Guest, Invite, User } from "@/types";

type FilterTab = "needs_guests" | "all";

interface InvitesClientProps {
  contentBlocks: ContentBlock[];
  shows: Show[];
  guests: Guest[];
  invites: Invite[];
  users: User[];
  currentUser: User | null;
}

export function InvitesClient({
  contentBlocks,
  shows,
  guests,
  invites,
  users,
  currentUser,
}: InvitesClientProps) {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>("needs_guests");

  // Build show lookup
  const showMap = useMemo(() => {
    const map = new Map<string, Show>();
    for (const show of shows) {
      map.set(show.id, show);
    }
    return map;
  }, [shows]);

  // Sort blocks by date ascending (most urgent first)
  const sortedBlocks = useMemo(() => {
    const filtered =
      activeTab === "needs_guests"
        ? contentBlocks.filter(
            (b) =>
              b.status === "needs_guests" || b.status === "partially_filled"
          )
        : contentBlocks;

    return [...filtered].sort((a, b) => {
      const dateCompare = (a.date ?? "").localeCompare(b.date ?? "");
      if (dateCompare !== 0) return dateCompare;
      const timeA = a.timeStart ? new Date(a.timeStart).getTime() : 0;
      const timeB = b.timeStart ? new Date(b.timeStart).getTime() : 0;
      return timeA - timeB;
    });
  }, [contentBlocks, activeTab]);

  // Selected block and its data
  const selectedBlock = useMemo(
    () => sortedBlocks.find((b) => b.id === selectedBlockId) ?? null,
    [sortedBlocks, selectedBlockId]
  );

  const selectedShow = useMemo(
    () =>
      selectedBlock?.showId ? showMap.get(selectedBlock.showId) ?? null : null,
    [selectedBlock, showMap]
  );

  const blockInvites = useMemo(
    () =>
      selectedBlock
        ? invites.filter((inv) => inv.contentBlockId === selectedBlock.id)
        : [],
    [invites, selectedBlock]
  );

  // Count confirmed guests per block
  function getGuestCounts(blockId: string) {
    const blockInvs = invites.filter((inv) => inv.contentBlockId === blockId);
    const confirmed = blockInvs.filter(
      (inv) => inv.status === "confirmed"
    ).length;
    return { confirmed, total: blockInvs.length };
  }

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "needs_guests", label: "Needs Guests" },
    { key: "all", label: "All Upcoming" },
  ];

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
      {/* Left panel: Content blocks list */}
      <div className="w-full lg:w-[40%] lg:min-w-[360px]">
        {/* Filter tabs */}
        <div className="mb-4 flex gap-1 rounded-lg border border-border-subtle bg-bg-card p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSelectedBlockId(null);
              }}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                activeTab === tab.key
                  ? "bg-wolf-blue text-white"
                  : "text-text-muted hover:text-text-primary hover:bg-bg-elevated"
              )}
            >
              {tab.label}
              {tab.key === "needs_guests" && (
                <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-900/50 px-1 text-[10px] font-semibold text-red-400">
                  {
                    contentBlocks.filter(
                      (b) =>
                        b.status === "needs_guests" ||
                        b.status === "partially_filled"
                    ).length
                  }
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Block list */}
        <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-260px)]">
          {sortedBlocks.length === 0 ? (
            <div className="rounded-lg border border-border-subtle bg-bg-card p-8 text-center">
              <AlertCircle className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
              <p className="text-sm text-text-muted">
                {activeTab === "needs_guests"
                  ? "All upcoming blocks have guests assigned."
                  : "No upcoming content blocks found."}
              </p>
            </div>
          ) : (
            sortedBlocks.map((block) => {
              const show = block.showId ? showMap.get(block.showId) : null;
              const counts = getGuestCounts(block.id);
              const isSelected = selectedBlockId === block.id;

              return (
                <button
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg border bg-bg-card p-4 text-left transition-all",
                    isSelected
                      ? "border-wolf-blue bg-[#0E61FC]/5"
                      : "border-border-subtle hover:border-border-emphasis hover:bg-bg-elevated"
                  )}
                >
                  {/* Show color dot */}
                  <div
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: show?.color ?? "#555" }}
                    title={show?.name ?? "Unknown show"}
                  />

                  {/* Block info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-text-primary">
                        {block.title || "Untitled Block"}
                      </p>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {block.date ? formatDate(block.date) : "No date"}
                        {block.timeStart && (
                          <> &middot; {formatTime(block.timeStart)}</>
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <UsersIcon size={12} />
                        {counts.confirmed}/{block.guestSlotsTotal ?? "?"}
                        {counts.total > counts.confirmed && (
                          <span className="text-text-muted">
                            ({counts.total} invited)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Status badge */}
                  <div className="shrink-0 flex items-center gap-2">
                    <StatusBadge
                      status={block.status ?? "needs_guests"}
                      variant="content"
                    />
                    <ChevronRight
                      size={16}
                      className={cn(
                        "text-text-muted transition-colors",
                        isSelected
                          ? "text-wolf-blue"
                          : "group-hover:text-text-primary"
                      )}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right panel: Guest suggestions */}
      <div className="w-full lg:w-[60%]">
        {selectedBlock && selectedShow ? (
          <SuggestedGuests
            guests={guests}
            contentBlock={selectedBlock}
            show={selectedShow}
            existingInvites={blockInvites}
            users={users}
            currentUser={currentUser}
          />
        ) : (
          <EmptyState
            icon={UsersIcon}
            title="Select a content block"
            description="Select a content block to see guest suggestions and send invites."
          />
        )}
      </div>
    </div>
  );
}
