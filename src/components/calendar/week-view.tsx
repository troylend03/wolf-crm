"use client";

import { useMemo, useState } from "react";
import { format, addDays, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { ContentBlockCard } from "./content-block-card";
import { ContentBlockDialog } from "./content-block-dialog";
import type { ContentBlock, Show, Invite, Guest } from "@/types";

interface WeekViewProps {
  contentBlocks: ContentBlock[];
  shows: Show[];
  invites: Invite[];
  guests: Guest[];
  weekStart: Date;
}

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function parseBlockDate(block: ContentBlock): Date | null {
  // Prefer the date string field, fall back to timeStart
  if (block.date) {
    const parts = block.date.split("-");
    if (parts.length === 3) {
      return new Date(
        parseInt(parts[0]),
        parseInt(parts[1]) - 1,
        parseInt(parts[2])
      );
    }
  }
  if (block.timeStart) {
    return new Date(block.timeStart);
  }
  return null;
}

function getBlockSortTime(block: ContentBlock): number {
  if (block.timeStart) {
    return new Date(block.timeStart).getTime();
  }
  return 0;
}

export function WeekView({
  contentBlocks,
  shows,
  invites,
  guests,
  weekStart,
}: WeekViewProps) {
  const [selectedBlock, setSelectedBlock] = useState<ContentBlock | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Build a map of showId -> show for quick lookups
  const showMap = useMemo(() => {
    const map = new Map<string, Show>();
    for (const show of shows) {
      map.set(show.id, show);
    }
    return map;
  }, [shows]);

  // Generate the 7 days of the week
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [weekStart]);

  // Group content blocks by day
  const blocksByDay = useMemo(() => {
    const map = new Map<string, ContentBlock[]>();

    for (const day of weekDays) {
      const key = format(day, "yyyy-MM-dd");
      map.set(key, []);
    }

    for (const block of contentBlocks) {
      const blockDate = parseBlockDate(block);
      if (!blockDate) continue;

      for (const day of weekDays) {
        if (isSameDay(blockDate, day)) {
          const key = format(day, "yyyy-MM-dd");
          const existing = map.get(key) || [];
          existing.push(block);
          map.set(key, existing);
          break;
        }
      }
    }

    // Sort each day's blocks by time
    for (const [key, blocks] of map) {
      blocks.sort((a, b) => getBlockSortTime(a) - getBlockSortTime(b));
      map.set(key, blocks);
    }

    return map;
  }, [contentBlocks, weekDays]);

  function handleBlockClick(block: ContentBlock) {
    setSelectedBlock(block);
    setDialogOpen(true);
  }

  function handleDialogClose(open: boolean) {
    setDialogOpen(open);
    if (!open) {
      setSelectedBlock(null);
    }
  }

  const selectedShow = selectedBlock
    ? showMap.get(selectedBlock.showId || "") || null
    : null;

  return (
    <>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border-subtle bg-border-subtle">
        {weekDays.map((day, index) => {
          const key = format(day, "yyyy-MM-dd");
          const dayBlocks = blocksByDay.get(key) || [];
          const today = isToday(day);

          return (
            <div key={key} className="flex flex-col bg-bg-page">
              {/* Day header */}
              <div
                className={cn(
                  "flex flex-col items-center border-b border-border-subtle bg-bg-card px-2 py-3",
                  today && "bg-wolf-blue/5"
                )}
              >
                <span className="text-xs font-medium uppercase text-text-muted">
                  {dayNames[index]}
                </span>
                <span
                  className={cn(
                    "mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold",
                    today
                      ? "bg-wolf-blue text-white"
                      : "text-text-primary"
                  )}
                >
                  {format(day, "d")}
                </span>
              </div>

              {/* Day content */}
              <div className="flex min-h-[200px] flex-col gap-1.5 p-1.5">
                {dayBlocks.map((block) => {
                  const show = showMap.get(block.showId || "") || null;
                  return (
                    <ContentBlockCard
                      key={block.id}
                      block={block}
                      show={show}
                      invites={invites}
                      onClick={() => handleBlockClick(block)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail dialog */}
      <ContentBlockDialog
        block={selectedBlock}
        show={selectedShow}
        invites={invites}
        guests={guests}
        open={dialogOpen}
        onOpenChange={handleDialogClose}
      />
    </>
  );
}
