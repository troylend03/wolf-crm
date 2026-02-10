"use client";

import { useState, useEffect, useTransition } from "react";
import { Dialog } from "@base-ui-components/react/dialog";
import type { Show } from "@/db/schema";
import { Tv } from "lucide-react";
import { cn } from "@/lib/utils";
import { addShow, editShow } from "@/app/actions";

interface ShowDialogProps {
  show?: Show;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formatOptions = [
  { value: "spaces", label: "Spaces" },
  { value: "livestream", label: "Livestream" },
  { value: "recording", label: "Recording" },
];

const dayOptions = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" },
  { value: "sat", label: "Saturday" },
  { value: "sun", label: "Sunday" },
];

const inputClassName =
  "w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-wolf-blue focus:ring-1 focus:ring-wolf-blue/30";

const labelClassName = "block text-sm font-medium text-text-secondary mb-1.5";

export function ShowDialog({ show, open, onOpenChange }: ShowDialogProps) {
  const isEditing = !!show;
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [color, setColor] = useState("#0E61FC");
  const [format, setFormat] = useState("spaces");
  const [defaultDayOfWeek, setDefaultDayOfWeek] = useState("mon");
  const [defaultTime, setDefaultTime] = useState("11:00");
  const [defaultDurationMinutes, setDefaultDurationMinutes] = useState(60);
  const [guestSlots, setGuestSlots] = useState(2);
  const [active, setActive] = useState(true);

  // Reset form when dialog opens or show changes
  useEffect(() => {
    if (open) {
      if (show) {
        setName(show.name || "");
        setColor(show.color || "#0E61FC");
        setFormat(show.format || "spaces");
        setDefaultDayOfWeek(show.defaultDayOfWeek || "mon");
        setDefaultTime(show.defaultTime || "11:00");
        setDefaultDurationMinutes(show.defaultDurationMinutes || 60);
        setGuestSlots(show.guestSlots || 2);
        setActive(show.active ?? true);
      } else {
        setName("");
        setColor("#0E61FC");
        setFormat("spaces");
        setDefaultDayOfWeek("mon");
        setDefaultTime("11:00");
        setDefaultDurationMinutes(60);
        setGuestSlots(2);
        setActive(true);
      }
    }
  }, [open, show]);

  function handleSave() {
    const data = {
      name,
      color,
      format,
      defaultDayOfWeek,
      defaultTime,
      defaultDurationMinutes,
      guestSlots,
      active,
    };

    startTransition(async () => {
      if (isEditing && show?.id) {
        await editShow(show.id, data);
      } else {
        await addShow(data);
      }
      onOpenChange(false);
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-border-subtle bg-[#111111] shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-[#262626] px-6 py-4">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${color}20`, color: color }}
            >
              <Tv size={18} />
            </div>
            <Dialog.Title className="text-lg font-semibold text-text-primary">
              {isEditing ? "Edit Show" : "Add Show"}
            </Dialog.Title>
          </div>

          {/* Form body */}
          <div className="max-h-[60vh] overflow-y-auto px-6 py-5 space-y-5">
            {/* Name */}
            <div>
              <label className={labelClassName}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. The Wolf Den"
                className={inputClassName}
              />
            </div>

            {/* Color */}
            <div>
              <label className={labelClassName}>Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="#0E61FC"
                  className={cn(inputClassName, "flex-1")}
                />
                <div
                  className="h-9 w-9 shrink-0 rounded-lg border border-[#262626]"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>

            {/* Format */}
            <div>
              <label className={labelClassName}>Format</label>
              <div className="flex gap-2">
                {formatOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={cn(
                      "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                      format === opt.value
                        ? "border-wolf-blue bg-wolf-blue/10 text-[#0E61FC]"
                        : "border-[#262626] bg-[#0a0a0a] text-text-secondary hover:border-[#333333] hover:text-text-primary"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Day of Week + Time - side by side */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClassName}>Default Day of Week</label>
                <select
                  value={defaultDayOfWeek}
                  onChange={(e) => setDefaultDayOfWeek(e.target.value)}
                  className={inputClassName}
                >
                  {dayOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>Default Time</label>
                <input
                  type="text"
                  value={defaultTime}
                  onChange={(e) => setDefaultTime(e.target.value)}
                  placeholder="HH:MM"
                  className={inputClassName}
                />
              </div>
            </div>

            {/* Duration + Guest Slots - side by side */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClassName}>Default Duration (min)</label>
                <input
                  type="number"
                  min={1}
                  value={defaultDurationMinutes}
                  onChange={(e) =>
                    setDefaultDurationMinutes(parseInt(e.target.value, 10) || 0)
                  }
                  className={inputClassName}
                />
              </div>

              <div>
                <label className={labelClassName}>Guest Slots</label>
                <input
                  type="number"
                  min={0}
                  value={guestSlots}
                  onChange={(e) =>
                    setGuestSlots(parseInt(e.target.value, 10) || 0)
                  }
                  className={inputClassName}
                />
              </div>
            </div>

            {/* Active toggle */}
            <div>
              <label className={labelClassName}>Active</label>
              <button
                type="button"
                onClick={() => setActive((prev) => !prev)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors w-full",
                  active
                    ? "border-green-800/50 bg-green-950/20 text-green-400"
                    : "border-[#262626] bg-[#0a0a0a] text-text-muted"
                )}
              >
                <div
                  className={cn(
                    "relative h-5 w-9 rounded-full transition-colors",
                    active ? "bg-green-500" : "bg-zinc-700"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                      active ? "translate-x-4" : "translate-x-0.5"
                    )}
                  />
                </div>
                {active ? "Show is active" : "Show is inactive"}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[#262626] px-6 py-4">
            <Dialog.Close className="rounded-lg border border-[#262626] bg-transparent px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary">
              Cancel
            </Dialog.Close>
            <button
              onClick={handleSave}
              disabled={!name.trim() || isPending}
              className={cn(
                "rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Show"}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
