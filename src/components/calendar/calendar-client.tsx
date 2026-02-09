"use client";

import { useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
} from "lucide-react";
import { startOfWeek, addWeeks, subWeeks, format } from "date-fns";
import { Toggle } from "@base-ui-components/react/toggle";
import { ToggleGroup } from "@base-ui-components/react/toggle-group";
import { cn } from "@/lib/utils";
import { WeekView } from "./week-view";
import { MonthView } from "./month-view";
import type { ContentBlock, Show, Invite, Guest } from "@/types";

interface CalendarClientProps {
  contentBlocks: ContentBlock[];
  shows: Show[];
  invites: Invite[];
  guests: Guest[];
}

export function CalendarClient({
  contentBlocks,
  shows,
  invites,
  guests,
}: CalendarClientProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [viewMode, setViewMode] = useState<"week" | "month">("week");

  const goToPrevWeek = useCallback(() => {
    setCurrentWeekStart((prev) => subWeeks(prev, 1));
  }, []);

  const goToNextWeek = useCallback(() => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1));
  }, []);

  const goToToday = useCallback(() => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  }, []);

  const handleViewChange = useCallback(
    (value: string[]) => {
      if (value.length > 0) {
        const next = value[0] as "week" | "month";
        setViewMode(next);
      }
    },
    []
  );

  const weekLabel = format(currentWeekStart, "MMM d");
  const weekEndDate = new Date(currentWeekStart);
  weekEndDate.setDate(weekEndDate.getDate() + 6);
  const weekEndLabel = format(weekEndDate, "MMM d, yyyy");

  return (
    <div className="flex flex-col gap-4">
      {/* Header bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevWeek}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            aria-label="Previous week"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={goToNextWeek}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            aria-label="Next week"
          >
            <ChevronRight size={16} />
          </button>

          <button
            onClick={goToToday}
            className="ml-1 flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-card px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
          >
            <CalendarIcon size={14} />
            Today
          </button>

          <span className="ml-2 text-sm font-semibold text-text-primary">
            {weekLabel} &ndash; {weekEndLabel}
          </span>
        </div>

        {/* Right: View toggle + Add button */}
        <div className="flex items-center gap-3">
          <ToggleGroup
            value={[viewMode]}
            onValueChange={handleViewChange}
            className="flex overflow-hidden rounded-lg border border-border-subtle"
          >
            <Toggle
              value="week"
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "week"
                  ? "bg-wolf-blue text-white"
                  : "bg-bg-card text-text-muted hover:text-text-primary"
              )}
            >
              Week
            </Toggle>
            <Toggle
              value="month"
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "month"
                  ? "bg-wolf-blue text-white"
                  : "bg-bg-card text-text-muted hover:text-text-primary"
              )}
            >
              Month
            </Toggle>
          </ToggleGroup>

          <button className="flex h-9 items-center gap-2 rounded-lg bg-wolf-blue px-4 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover">
            <Plus size={16} />
            Add Content Block
          </button>
        </div>
      </div>

      {/* Calendar view */}
      {viewMode === "week" ? (
        <WeekView
          contentBlocks={contentBlocks}
          shows={shows}
          invites={invites}
          guests={guests}
          weekStart={currentWeekStart}
        />
      ) : (
        <MonthView
          contentBlocks={contentBlocks}
          shows={shows}
          invites={invites}
          guests={guests}
          currentDate={currentWeekStart}
        />
      )}
    </div>
  );
}
