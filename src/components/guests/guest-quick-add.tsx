"use client";

import { useState, useTransition } from "react";
import { Dialog } from "@base-ui-components/react/dialog";
import { Plus, Loader2 } from "lucide-react";
import { addGuest } from "@/app/actions";

export function GuestQuickAdd() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [xHandle, setXHandle] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    startTransition(async () => {
      const handle = xHandle.trim().startsWith("@")
        ? xHandle.trim().slice(1)
        : xHandle.trim();

      await addGuest({
        name: name.trim(),
        xHandle: handle || undefined,
        lifecycleStage: "prospect",
        source: "quick_add",
      });

      setName("");
      setXHandle("");
      setOpen(false);
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!isPending) {
      setOpen(nextOpen);
      if (!nextOpen) {
        setName("");
        setXHandle("");
      }
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      {/* Floating trigger button */}
      <Dialog.Trigger
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-wolf-blue text-white shadow-lg shadow-wolf-blue/25 transition-transform duration-150 hover:scale-110 hover:bg-wolf-blue-hover active:scale-95"
        aria-label="Quick add guest"
      >
        <Plus size={24} />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border-subtle bg-bg-card p-6 shadow-2xl">
          <Dialog.Title className="text-lg font-semibold text-white">
            Quick Add Guest
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-text-secondary">
            Add a new guest to the CRM. You can fill in more details later.
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Name field */}
            <div>
              <label
                htmlFor="guest-name"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Name
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Thompson"
                className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-wolf-blue focus:ring-1 focus:ring-wolf-blue"
                disabled={isPending}
                autoFocus
              />
            </div>

            {/* X Handle field */}
            <div>
              <label
                htmlFor="guest-x-handle"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                X Handle
              </label>
              <div className="flex">
                <span className="inline-flex items-center rounded-l-lg border border-r-0 border-border-subtle bg-bg-page px-3 text-sm text-text-muted">
                  @
                </span>
                <input
                  id="guest-x-handle"
                  type="text"
                  value={xHandle}
                  onChange={(e) => setXHandle(e.target.value)}
                  placeholder="handle"
                  className="w-full rounded-r-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-wolf-blue focus:ring-1 focus:ring-wolf-blue"
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Dialog.Close
                className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-white"
                disabled={isPending}
              >
                Cancel
              </Dialog.Close>
              <button
                type="submit"
                disabled={isPending || !name.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Guest"
                )}
              </button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
