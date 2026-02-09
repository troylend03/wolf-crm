"use client";

import { useState, useEffect, useTransition } from "react";
import type { Show, User } from "@/db/schema";
import {
  Tv,
  Plus,
  Edit,
  Calendar,
  Clock,
  Users,
  Mic,
  Video,
  Film,
  Zap,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { generateWeekSchedule } from "@/app/actions";
import { ShowDialog } from "./show-dialog";

interface ShowsClientProps {
  shows: Show[];
  users: User[];
}

const formatIcons: Record<string, React.ElementType> = {
  spaces: Mic,
  livestream: Video,
  recording: Film,
};

const formatLabels: Record<string, string> = {
  spaces: "Spaces",
  livestream: "Livestream",
  recording: "Recording",
};

const dayLabels: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

function formatTime12h(time: string): string {
  if (!time) return "";
  const parts = time.split(":");
  const hours = parseInt(parts[0], 10);
  const minutes = parts[1] || "00";
  const period = hours >= 12 ? "PM" : "AM";
  const h = hours % 12 || 12;
  return `${h}:${minutes} ${period}`;
}

export function ShowsClient({ shows, users }: ShowsClientProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<Show | undefined>(undefined);
  const [scheduleMessage, setScheduleMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (scheduleMessage) {
      const timer = setTimeout(() => setScheduleMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [scheduleMessage]);

  function handleAddShow() {
    setEditingShow(undefined);
    setDialogOpen(true);
  }

  function handleEditShow(show: Show) {
    setEditingShow(show);
    setDialogOpen(true);
  }

  function handleGenerateSchedule() {
    startTransition(async () => {
      const blocks = await generateWeekSchedule();
      setScheduleMessage(
        `${blocks.length} content block${blocks.length !== 1 ? "s" : ""} created for next week.`
      );
    });
  }

  return (
    <div>
      {/* Header actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 text-text-muted text-sm">
          <Tv size={16} />
          <span>
            {shows.length} show{shows.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateSchedule}
            disabled={isPending}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-colors",
              "hover:bg-bg-card hover:text-text-primary",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <Zap size={16} />
            {isPending ? "Generating..." : "Generate Next Week's Schedule"}
          </button>

          <button
            onClick={handleAddShow}
            className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover"
          >
            <Plus size={16} />
            Add Show
          </button>
        </div>
      </div>

      {/* Schedule generation message */}
      {scheduleMessage && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-green-800/50 bg-green-950/30 px-4 py-3 text-sm text-green-400 animate-[fadeIn_0.15s_ease-out]">
          <Calendar size={16} className="shrink-0" />
          {scheduleMessage}
        </div>
      )}

      {/* Shows grid */}
      {shows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-bg-card py-16 text-center">
          <Tv size={40} className="mb-3 text-text-muted" />
          <p className="text-text-secondary font-medium">No shows yet</p>
          <p className="mt-1 text-sm text-text-muted">
            Create your first show to get started.
          </p>
          <button
            onClick={handleAddShow}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover"
          >
            <Plus size={16} />
            Add Show
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shows.map((show) => {
            const FormatIcon = formatIcons[show.format || "spaces"] || Mic;
            const formatLabel =
              formatLabels[show.format || "spaces"] || show.format;
            const dayLabel =
              dayLabels[show.defaultDayOfWeek?.toLowerCase() || ""] ||
              show.defaultDayOfWeek ||
              "TBD";
            const timeLabel = show.defaultTime
              ? formatTime12h(show.defaultTime)
              : "TBD";

            return (
              <div
                key={show.id}
                className="group relative overflow-hidden rounded-xl border border-[#262626] bg-[#111111] transition-colors hover:border-[#333333]"
              >
                {/* Color indicator - left border */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
                  style={{ backgroundColor: show.color || "#0E61FC" }}
                />

                <div className="p-5 pl-5">
                  {/* Top row: name + active indicator */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-text-primary truncate">
                        {show.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Active/Inactive indicator */}
                      {show.active ? (
                        <span className="inline-flex items-center gap-1.5 text-green-400">
                          <ToggleRight size={20} />
                          <span className="text-xs font-medium">Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-text-muted">
                          <ToggleLeft size={20} />
                          <span className="text-xs font-medium">Inactive</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Format badge */}
                  <div className="mb-4">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: `${show.color || "#0E61FC"}15`,
                        color: show.color || "#0E61FC",
                      }}
                    >
                      <FormatIcon size={12} />
                      {formatLabel}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <Calendar size={14} className="shrink-0 text-text-muted" />
                      <span>
                        Every {dayLabel} at {timeLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <Clock size={14} className="shrink-0 text-text-muted" />
                      <span>{show.defaultDurationMinutes || 60} min</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <Users size={14} className="shrink-0 text-text-muted" />
                      <span>
                        {show.guestSlots || 0} guest slot
                        {(show.guestSlots || 0) !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  {/* Edit button */}
                  <button
                    onClick={() => handleEditShow(show)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
                  >
                    <Edit size={12} />
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Show dialog for create/edit */}
      <ShowDialog
        show={editingShow}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
