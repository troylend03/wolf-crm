"use client";

import { useMemo, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  isToday,
  format,
} from "date-fns";
import { cn } from "@/lib/utils";
import { ContentBlockCard } from "./content-block-card";
import { ContentBlockDialog } from "./content-block-dialog";
import type { ContentBlock, Show, Invite, Guest } from "@/types";

interface MonthViewProps {
  contentBlocks: ContentBlock[];
  shows: Show[];
  invites: Invite[];
  guests: Guest[];
  currentDate: Date;
}

const dayHeaders = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const statusDotColors: Record<string, string> = {
  needs_guests: "bg-red-500",
  partially_filled: "bg-yellow-500",
  scheduled: "bg-blue-500",
  live: "bg-green-500",
  completed: "bg-zinc-500",
  clipping: "bg-purple-500",
  published: "bg-emerald-500",
};

function parseBlockDate(block: ContentBlock): Date | null {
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
  if (block.timeStart) return new Date(block.timeStart).getTime();
  return 0;
}

export function MonthView({
  contentBlocks,
  shows,
  invites,
  guests,
  currentDate,
}: MonthViewProps) {
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<ContentBlock | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const showMap = useMemo(() => {
    const map = new Map<string, Show>();
    for (const show of shows) {
      map.set(show.id, show);
    }
    return map;
  }, [shows]);

  // Generate calendar grid dates (fills out complete weeks)
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = useMemo(() => {
    const days: Date[] = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [calendarStart, calendarEnd]);

  // Group content blocks by date key
  const blocksByDate = useMemo(() => {
    const map = new Map<string, ContentBlock[]>();
    for (const block of contentBlocks) {
      const blockDate = parseBlockDate(block);
      if (!blockDate) continue;
      const key = format(blockDate, "yyyy-MM-dd");
      const existing = map.get(key) || [];
      existing.push(block);
      map.set(key, existing);
    }
    // Sort by time
    for (const [key, blocks] of map) {
      blocks.sort((a, b) => getBlockSortTime(a) - getBlockSortTime(b));
      map.set(key, blocks);
    }
    return map;
  }, [contentBlocks]);

  // Blocks for the selected day drill-down
  const selectedDayBlocks = useMemo(() => {
    if (!selectedDay) return [];
    const key = format(selectedDay, "yyyy-MM-dd");
    return blocksByDate.get(key) || [];
  }, [selectedDay, blocksByDate]);

  function handleDayClick(day: Date) {
    setSelectedDay((prev) =>
      prev && isSameDay(prev, day) ? null : day
    );
  }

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
      {/* Month grid */}
      <div className="overflow-hidden rounded-xl border border-border-subtle">
        {/* Day headers */}
        <div className="grid grid-cols-7 bg-bg-card">
          {dayHeaders.map((name) => (
            <div
              key={name}
              className="border-b border-border-subtle px-2 py-2.5 text-center text-xs font-medium uppercase text-text-muted"
            >
              {name}
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7 gap-px bg-border-subtle">
          {calendarDays.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayBlocks = blocksByDate.get(key) || [];
            const inMonth = isSameMonth(day, currentDate);
            const today = isToday(day);
            const isSelected = selectedDay && isSameDay(day, selectedDay);

            return (
              <button
                key={key}
                onClick={() => handleDayClick(day)}
                className={cn(
                  "flex min-h-[80px] flex-col items-start p-2 text-left transition-colors",
                  inMonth ? "bg-bg-page" : "bg-bg-page/50",
                  isSelected && "bg-wolf-blue/5 ring-1 ring-inset ring-wolf-blue/30",
                  !isSelected && "hover:bg-bg-elevated"
                )}
              >
                <span
                  className={cn(
                    "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                    today
                      ? "bg-wolf-blue text-white"
                      : inMonth
                      ? "text-text-primary"
                      : "text-text-muted"
                  )}
                >
                  {format(day, "d")}
                </span>

                {/* Content block indicators */}
                {dayBlocks.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-1">
                    {dayBlocks.slice(0, 4).map((block) => {
                      const show = showMap.get(block.showId || "");
                      return (
                        <span
                          key={block.id}
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: show?.color || "#0E61FC",
                          }}
                          title={show?.name || block.title || ""}
                        />
                      );
                    })}
                    {dayBlocks.length > 4 && (
                      <span className="text-[9px] leading-none text-text-muted">
                        +{dayBlocks.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day drill-down */}
      {selectedDay && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary">
              {format(selectedDay, "EEEE, MMMM d")}
            </h3>
            <span className="text-xs text-text-muted">
              {selectedDayBlocks.length} content block
              {selectedDayBlocks.length !== 1 ? "s" : ""}
            </span>
          </div>

          {selectedDayBlocks.length === 0 ? (
            <p className="text-sm text-text-muted">
              No content blocks scheduled for this day.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {selectedDayBlocks.map((block) => {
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
          )}
        </div>
      )}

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
