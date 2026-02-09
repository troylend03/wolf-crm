"use client";

import { useState, useTransition, useMemo } from "react";
import { Dialog } from "@base-ui-components/react/dialog";
import {
  X,
  Clock,
  Calendar as CalendarIcon,
  Users,
  Mic,
  Video,
  Film,
  Plus,
  Send,
  Search,
} from "lucide-react";
import { cn, formatDate, formatTime } from "@/lib/utils";
import { addInvite, editContentBlock } from "@/app/actions";
import { Avatar } from "@/components/shared/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import type { ContentBlock, Show, Invite, Guest } from "@/types";

interface ContentBlockDialogProps {
  block: ContentBlock | null;
  show: Show | null;
  invites: Invite[];
  guests: Guest[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: () => void;
}

const formatIcons: Record<string, React.ElementType> = {
  spaces: Mic,
  livestream: Video,
  recording: Film,
};

const contentStatuses = [
  "needs_guests",
  "partially_filled",
  "scheduled",
  "live",
  "completed",
  "clipping",
  "published",
];

function durationMinutes(
  start: Date | string | null | undefined,
  end: Date | string | null | undefined
): number | null {
  if (!start || !end) return null;
  const s = typeof start === "string" ? new Date(start) : start;
  const e = typeof end === "string" ? new Date(end) : end;
  return Math.round((e.getTime() - s.getTime()) / 60000);
}

export function ContentBlockDialog({
  block,
  show,
  invites: allInvites,
  guests: allGuests,
  open,
  onOpenChange,
  onUpdate,
}: ContentBlockDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [guestSearch, setGuestSearch] = useState("");
  const [showInviteSearch, setShowInviteSearch] = useState(false);
  const [notes, setNotes] = useState(block?.notes || "");

  // Reset internal state when block changes
  const blockId = block?.id;

  // Invites for this block
  const blockInvites = useMemo(
    () => allInvites.filter((inv) => inv.contentBlockId === blockId),
    [allInvites, blockId]
  );

  // Guests that have invites for this block
  const invitedGuestIds = new Set(
    blockInvites.map((inv) => inv.guestId).filter(Boolean)
  );

  // Confirmed guests
  const confirmedInvites = blockInvites.filter(
    (inv) => inv.status === "confirmed"
  );
  const confirmedGuests = confirmedInvites
    .map((inv) => allGuests.find((g) => g.id === inv.guestId))
    .filter(Boolean) as Guest[];

  // Filtered guests for invite search
  const searchResults = useMemo(() => {
    if (!guestSearch.trim()) return [];
    const q = guestSearch.toLowerCase();
    return allGuests
      .filter(
        (g) =>
          !invitedGuestIds.has(g.id) &&
          (g.name?.toLowerCase().includes(q) ||
            g.xHandle?.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [allGuests, guestSearch, invitedGuestIds]);

  if (!block) return null;

  const FormatIcon = formatIcons[show?.format || ""] || Mic;
  const duration = durationMinutes(block.timeStart, block.timeEnd);
  const showColor = show?.color || "#0E61FC";

  function handleStatusChange(newStatus: string) {
    startTransition(async () => {
      await editContentBlock(block!.id, { status: newStatus });
      onUpdate?.();
    });
  }

  function handleNotesBlur() {
    if (notes !== (block?.notes || "")) {
      startTransition(async () => {
        await editContentBlock(block!.id, { notes });
        onUpdate?.();
      });
    }
  }

  function handleSendInvite(guestId: string) {
    startTransition(async () => {
      await addInvite({
        guestId,
        contentBlockId: block!.id,
        channel: "x_dm",
        status: "sent",
        sentAt: new Date(),
      });
      setGuestSearch("");
      onUpdate?.();
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[500px] flex-col overflow-hidden border-l border-border-subtle bg-bg-card shadow-2xl slide-in-right">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
            <div className="flex items-center gap-3">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: showColor }}
              />
              <Dialog.Title className="text-lg font-semibold text-text-primary">
                {show?.name || block.title || "Content Block"}
              </Dialog.Title>
            </div>
            <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary">
              <X size={18} />
            </Dialog.Close>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="flex flex-col gap-6">
              {/* Meta info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <CalendarIcon size={14} className="text-text-muted" />
                  <span>
                    {block.date ? formatDate(block.date) : "No date set"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <Clock size={14} className="text-text-muted" />
                  <span>
                    {block.timeStart ? formatTime(block.timeStart) : "TBD"}
                    {duration ? ` (${duration}m)` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <FormatIcon size={14} className="text-text-muted" />
                  <span className="capitalize">
                    {show?.format || "Unknown format"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <Users size={14} className="text-text-muted" />
                  <span>
                    {confirmedGuests.length}/{block.guestSlotsTotal || 0} guests
                    filled
                  </span>
                </div>
              </div>

              {/* Status selector */}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                  Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {contentStatuses.map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      disabled={isPending}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                        block.status === status
                          ? "ring-2 ring-wolf-blue ring-offset-1 ring-offset-bg-card"
                          : "opacity-60 hover:opacity-100"
                      )}
                    >
                      <StatusBadge status={status} variant="content" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Host list */}
              {block.hostIds && block.hostIds.length > 0 && (
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                    Hosts
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {block.hostIds.map((hostId) => (
                      <span
                        key={hostId}
                        className="inline-flex items-center rounded-full bg-bg-elevated px-3 py-1 text-xs font-medium text-text-secondary"
                      >
                        {hostId}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Confirmed guests */}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                  Confirmed Guests ({confirmedGuests.length})
                </label>
                {confirmedGuests.length === 0 ? (
                  <p className="text-sm text-text-muted">
                    No confirmed guests yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {confirmedGuests.map((guest) => (
                      <div
                        key={guest.id}
                        className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated p-3"
                      >
                        <Avatar
                          src={guest.profileImageUrl}
                          name={guest.name || "Guest"}
                          size="sm"
                        />
                        <div className="flex-1 overflow-hidden">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {guest.name}
                          </p>
                          {guest.xHandle && (
                            <p className="truncate text-xs text-text-muted">
                              @{guest.xHandle}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All invites for this block */}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                  Invites ({blockInvites.length})
                </label>
                {blockInvites.length === 0 ? (
                  <p className="text-sm text-text-muted">
                    No invites sent yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {blockInvites.map((invite) => {
                      const guest = allGuests.find(
                        (g) => g.id === invite.guestId
                      );
                      return (
                        <div
                          key={invite.id}
                          className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <Avatar
                              src={guest?.profileImageUrl}
                              name={guest?.name || "Guest"}
                              size="sm"
                            />
                            <span className="truncate text-sm text-text-primary">
                              {guest?.name || "Unknown"}
                            </span>
                          </div>
                          <StatusBadge
                            status={invite.status || "draft"}
                            variant="invite"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Invite a guest */}
              <div>
                <button
                  onClick={() => setShowInviteSearch((prev) => !prev)}
                  className="flex items-center gap-2 rounded-lg border border-dashed border-border-subtle px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-wolf-blue hover:text-wolf-blue"
                >
                  <Plus size={14} />
                  Invite a Guest
                </button>

                {showInviteSearch && (
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2">
                      <Search size={14} className="shrink-0 text-text-muted" />
                      <input
                        type="text"
                        placeholder="Search guests by name or handle..."
                        value={guestSearch}
                        onChange={(e) => setGuestSearch(e.target.value)}
                        className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
                        autoFocus
                      />
                    </div>

                    {searchResults.length > 0 && (
                      <div className="flex flex-col gap-1 rounded-lg border border-border-subtle bg-bg-elevated p-1.5">
                        {searchResults.map((guest) => (
                          <div
                            key={guest.id}
                            className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-bg-card"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <Avatar
                                src={guest.profileImageUrl}
                                name={guest.name || "Guest"}
                                size="sm"
                              />
                              <div className="overflow-hidden">
                                <p className="truncate text-sm font-medium text-text-primary">
                                  {guest.name}
                                </p>
                                {guest.xHandle && (
                                  <p className="truncate text-xs text-text-muted">
                                    @{guest.xHandle}
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => handleSendInvite(guest.id)}
                              disabled={isPending}
                              className="flex shrink-0 items-center gap-1.5 rounded-md bg-wolf-blue px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-wolf-blue-hover disabled:opacity-50"
                            >
                              <Send size={11} />
                              Invite
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {guestSearch.trim() && searchResults.length === 0 && (
                      <p className="px-1 text-xs text-text-muted">
                        No matching guests found.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={handleNotesBlur}
                  placeholder="Add notes for this content block..."
                  rows={4}
                  className="w-full resize-none rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-wolf-blue"
                />
              </div>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
