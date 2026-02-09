"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Dialog } from "@base-ui-components/react/dialog";
import {
  Search,
  Plus,
  Send,
  CalendarDays,
  Users,
  Tv,
  User,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  group: "Guests" | "Shows" | "Actions";
  icon: React.ElementType;
  name: string;
  description: string;
  onSelect: () => void;
}

const staticItems: CommandItem[] = [
  // Guests
  {
    id: "guest-alex",
    group: "Guests",
    icon: User,
    name: "Alex Thompson",
    description: "Crypto analyst, 45K followers",
    onSelect: () => {},
  },
  {
    id: "guest-sarah",
    group: "Guests",
    icon: User,
    name: "Sarah Chen",
    description: "DeFi researcher, 120K followers",
    onSelect: () => {},
  },
  {
    id: "guest-mike",
    group: "Guests",
    icon: User,
    name: "Mike Rodriguez",
    description: "Trading educator, 89K followers",
    onSelect: () => {},
  },
  {
    id: "guest-emma",
    group: "Guests",
    icon: User,
    name: "Emma Williams",
    description: "NFT artist, 32K followers",
    onSelect: () => {},
  },
  // Shows
  {
    id: "show-wolf-den",
    group: "Shows",
    icon: Tv,
    name: "The Wolf Den",
    description: "Daily market analysis show",
    onSelect: () => {},
  },
  {
    id: "show-crypto",
    group: "Shows",
    icon: Tv,
    name: "Crypto Town Hall",
    description: "Weekly roundtable discussion",
    onSelect: () => {},
  },
  {
    id: "show-defi",
    group: "Shows",
    icon: Tv,
    name: "DeFi Deep Dive",
    description: "Technical DeFi exploration",
    onSelect: () => {},
  },
  // Actions
  {
    id: "action-new-guest",
    group: "Actions",
    icon: Plus,
    name: "New Guest",
    description: "Add a new guest to the CRM",
    onSelect: () => {},
  },
  {
    id: "action-new-invite",
    group: "Actions",
    icon: Send,
    name: "New Invite",
    description: "Send an invitation to a guest",
    onSelect: () => {},
  },
  {
    id: "action-new-content",
    group: "Actions",
    icon: CalendarDays,
    name: "New Content Block",
    description: "Schedule a new content block",
    onSelect: () => {},
  },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Filter items based on query
  const filteredItems = query.length === 0
    ? staticItems
    : staticItems.filter(
        (item) =>
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase())
      );

  // Group filtered items
  const groups = filteredItems.reduce<Record<string, CommandItem[]>>(
    (acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    },
    {}
  );

  const groupOrder: Array<"Guests" | "Shows" | "Actions"> = ["Guests", "Shows", "Actions"];
  const orderedGroups = groupOrder.filter((g) => groups[g]?.length);

  // Keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  // Reset state when opening
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      // Focus input after dialog opens
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Keyboard navigation within the palette
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setActiveIndex((prev) =>
            prev < filteredItems.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setActiveIndex((prev) =>
            prev > 0 ? prev - 1 : filteredItems.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (filteredItems[activeIndex]) {
            filteredItems[activeIndex].onSelect();
            onOpenChange(false);
          }
          break;
        case "Escape":
          e.preventDefault();
          onOpenChange(false);
          break;
      }
    },
    [filteredItems, activeIndex, onOpenChange]
  );

  // Scroll active item into view
  useEffect(() => {
    const activeEl = listRef.current?.querySelector(
      `[data-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // Reset active index when query changes
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  let flatIndex = -1;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-border-subtle bg-bg-card shadow-2xl">
          {/* Search input */}
          <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
            <Search size={18} className="shrink-0 text-text-muted" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search guests, shows, or actions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="flex h-5 items-center rounded border border-border-subtle bg-bg-elevated px-1.5 text-[10px] font-medium text-text-muted">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div
            ref={listRef}
            className="max-h-[320px] overflow-y-auto overscroll-contain px-2 py-2"
          >
            {filteredItems.length === 0 ? (
              <div className="py-8 text-center text-sm text-text-muted">
                No results found for &ldquo;{query}&rdquo;
              </div>
            ) : (
              orderedGroups.map((groupName) => {
                const items = groups[groupName];
                const GroupIcon =
                  groupName === "Guests"
                    ? Users
                    : groupName === "Shows"
                    ? Tv
                    : ArrowRight;

                return (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <div className="flex items-center gap-2 px-2 py-1.5">
                      <GroupIcon size={12} className="text-text-muted" />
                      <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
                        {groupName}
                      </span>
                    </div>

                    {items.map((item) => {
                      flatIndex++;
                      const idx = flatIndex;
                      const isActive = idx === activeIndex;

                      return (
                        <button
                          key={item.id}
                          data-index={idx}
                          onClick={() => {
                            item.onSelect();
                            onOpenChange(false);
                          }}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                            isActive
                              ? "bg-[#0E61FC]/10 text-[#0E61FC]"
                              : "text-text-secondary hover:bg-bg-elevated"
                          )}
                        >
                          <item.icon
                            size={16}
                            className={cn(
                              "shrink-0",
                              isActive ? "text-[#0E61FC]" : "text-text-muted"
                            )}
                          />
                          <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">
                              {item.name}
                            </p>
                            <p
                              className={cn(
                                "text-xs truncate",
                                isActive ? "text-[#0E61FC]/70" : "text-text-muted"
                              )}
                            >
                              {item.description}
                            </p>
                          </div>
                          {isActive && (
                            <kbd className="flex h-5 items-center rounded border border-[#0E61FC]/30 bg-[#0E61FC]/10 px-1.5 text-[10px] font-medium text-[#0E61FC]">
                              Enter
                            </kbd>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2">
            <div className="flex items-center gap-3 text-xs text-text-muted">
              <span className="flex items-center gap-1">
                <kbd className="inline-flex h-4 w-4 items-center justify-center rounded border border-border-subtle bg-bg-elevated text-[9px]">
                  &uarr;
                </kbd>
                <kbd className="inline-flex h-4 w-4 items-center justify-center rounded border border-border-subtle bg-bg-elevated text-[9px]">
                  &darr;
                </kbd>
                navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="inline-flex h-4 items-center justify-center rounded border border-border-subtle bg-bg-elevated px-1 text-[9px]">
                  Enter
                </kbd>
                select
              </span>
            </div>
            <span className="text-xs text-text-muted">
              {filteredItems.length} result{filteredItems.length !== 1 ? "s" : ""}
            </span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
