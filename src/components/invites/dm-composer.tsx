"use client";

import { useState, useMemo, useEffect } from "react";
import { Dialog } from "@base-ui-components/react/dialog";
import {
  Send,
  Mail,
  MessageSquare,
  Phone,
  Check,
  X,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate, formatTime } from "@/lib/utils";
import { Avatar } from "@/components/shared/avatar";
import { addInvite } from "@/app/actions";
import type { Guest, ContentBlock, Show, User } from "@/types";
import type { InviteChannel } from "@/types";

interface DmComposerProps {
  guest: Guest;
  contentBlock: ContentBlock;
  show: Show;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
  users: User[];
  currentUser: User | null;
}

const DEFAULT_TEMPLATE = `Hey {guest_name}! Hope you're doing well.

We'd love to have you on {show_name} on {date} at {time}. It's going to be a great conversation and I think your perspective would be incredibly valuable.

Let me know if you're available!

Best,
{host_name}`;

export function DmComposer({
  guest,
  contentBlock,
  show,
  open,
  onOpenChange,
  onSent,
  users,
  currentUser,
}: DmComposerProps) {
  const [sendFromUserId, setSendFromUserId] = useState<string>(
    currentUser?.id ?? ""
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentChannel, setSentChannel] = useState<string>("");

  // Users who have X accounts (for the dropdown)
  const senderOptions = useMemo(
    () => users.filter((u) => u.xHandle || u.email),
    [users]
  );

  const selectedSender = useMemo(
    () => users.find((u) => u.id === sendFromUserId) ?? currentUser,
    [users, sendFromUserId, currentUser]
  );

  // Build message from template
  const defaultMessage = useMemo(() => {
    const dateStr = contentBlock.date
      ? formatDate(contentBlock.date)
      : "TBD";
    const timeStr = contentBlock.timeStart
      ? formatTime(contentBlock.timeStart)
      : "TBD";

    return DEFAULT_TEMPLATE
      .replace(/{guest_name}/g, guest.name?.split(" ")[0] ?? "there")
      .replace(/{show_name}/g, show.name ?? "our show")
      .replace(/{date}/g, dateStr)
      .replace(/{time}/g, timeStr)
      .replace(/{host_name}/g, selectedSender?.name ?? "The Team");
  }, [guest, contentBlock, show, selectedSender]);

  const [message, setMessage] = useState(defaultMessage);

  // Reset message when guest/show changes
  useEffect(() => {
    setMessage(defaultMessage);
    setSent(false);
    setSending(false);
  }, [defaultMessage]);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setSent(false);
      setSending(false);
    }
  }, [open]);

  async function handleSend(channel: InviteChannel) {
    if (sending) return;
    setSending(true);
    setSentChannel(channel);

    try {
      await addInvite({
        guestId: guest.id,
        contentBlockId: contentBlock.id,
        invitedByUserId: sendFromUserId || currentUser?.id,
        channel,
        messageSent: message,
        sentAt: new Date(),
        status: "sent",
      });

      setSent(true);
      setTimeout(() => {
        onSent();
      }, 1500);
    } catch {
      setSending(false);
    }
  }

  function getChannelLabel(channel: string): string {
    switch (channel) {
      case "x_dm":
        return "X DM";
      case "email":
        return "Email";
      case "in_person":
        return "Manual Outreach";
      default:
        return channel;
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-border-subtle bg-bg-card shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
            <div className="flex items-center gap-3">
              <MessageSquare size={18} className="text-wolf-blue" />
              <h3 className="text-base font-semibold text-text-primary">
                Compose Invite
              </h3>
            </div>
            <Dialog.Close className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary">
              <X size={16} />
            </Dialog.Close>
          </div>

          {sent ? (
            /* Success state */
            <div className="flex flex-col items-center justify-center px-5 py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-950">
                <Check size={28} className="text-green-400" />
              </div>
              <p className="mt-4 text-base font-semibold text-text-primary">
                Invite Sent!
              </p>
              <p className="mt-1 text-sm text-text-muted">
                {guest.name} has been invited via{" "}
                {getChannelLabel(sentChannel)}.
              </p>
            </div>
          ) : (
            <>
              {/* Guest + Show info */}
              <div className="border-b border-border-subtle px-5 py-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={guest.profileImageUrl}
                    name={guest.name || "?"}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary">
                      {guest.name}
                    </p>
                    {guest.xHandle && (
                      <p className="text-xs text-text-muted">
                        @{guest.xHandle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: show.color ?? "#555",
                      }}
                    />
                    {show.name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {contentBlock.date
                      ? formatDate(contentBlock.date)
                      : "TBD"}
                    {contentBlock.timeStart && (
                      <> at {formatTime(contentBlock.timeStart)}</>
                    )}
                  </span>
                </div>
              </div>

              {/* Send from */}
              <div className="border-b border-border-subtle px-5 py-3">
                <label className="mb-1.5 block text-xs font-medium text-text-muted">
                  Send from
                </label>
                <select
                  value={sendFromUserId}
                  onChange={(e) => setSendFromUserId(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-wolf-blue"
                >
                  {senderOptions.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                      {user.xHandle ? ` (@${user.xHandle})` : ""}
                    </option>
                  ))}
                  {senderOptions.length === 0 && currentUser && (
                    <option value={currentUser.id}>
                      {currentUser.name}
                    </option>
                  )}
                </select>
              </div>

              {/* Message textarea */}
              <div className="px-5 py-4">
                <label className="mb-1.5 block text-xs font-medium text-text-muted">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={8}
                  className="w-full resize-none rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm leading-relaxed text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-wolf-blue"
                  placeholder="Write your invite message..."
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 border-t border-border-subtle px-5 py-4">
                <button
                  onClick={() => handleSend("x_dm")}
                  disabled={sending}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-lg bg-wolf-blue px-4 py-2.5 text-sm font-medium text-white transition-colors",
                    sending
                      ? "cursor-not-allowed opacity-60"
                      : "hover:bg-wolf-blue-hover"
                  )}
                >
                  <Send size={14} />
                  Send via X DM
                </button>
                <button
                  onClick={() => handleSend("email")}
                  disabled={sending}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors",
                    sending
                      ? "cursor-not-allowed opacity-60"
                      : "hover:bg-bg-elevated hover:text-text-primary"
                  )}
                >
                  <Mail size={14} />
                  Email
                </button>
                <button
                  onClick={() => handleSend("in_person")}
                  disabled={sending}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-text-muted transition-colors",
                    sending
                      ? "cursor-not-allowed opacity-60"
                      : "hover:text-text-primary"
                  )}
                >
                  <Phone size={14} />
                  Log Manual
                </button>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
