"use client";

import { Menu, Search, Bell } from "lucide-react";

interface TopbarProps {
  title: string;
  onMenuToggle: () => void;
  onSearchOpen: () => void;
  onNotificationsOpen: () => void;
  unreadCount?: number;
  /** Optional slot to replace the default notification bell with a wrapped version (e.g. Popover trigger) */
  notificationSlot?: React.ReactNode;
}

export function Topbar({
  title,
  onMenuToggle,
  onSearchOpen,
  onNotificationsOpen,
  unreadCount = 0,
  notificationSlot,
}: TopbarProps) {
  const defaultBell = (
    <button
      onClick={onNotificationsOpen}
      className="relative flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
      aria-label="Notifications"
    >
      <Bell size={20} />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
        </span>
      )}
    </button>
  );

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-subtle bg-bg-page px-4 sm:px-6">
      {/* Left side */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuToggle}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <h1 className="text-lg font-semibold text-text-primary">{title}</h1>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Search trigger */}
        <button
          onClick={onSearchOpen}
          className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-bg-elevated px-3 text-sm text-text-muted hover:text-text-secondary hover:border-border-emphasis transition-colors"
          aria-label="Open search"
        >
          <Search size={16} />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-border-subtle bg-bg-card px-1.5 text-[10px] font-medium text-text-muted">
            <span className="text-xs">&#8984;</span>K
          </kbd>
        </button>

        {/* Notification bell (or custom slot) */}
        {notificationSlot ?? defaultBell}

        {/* User avatar */}
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full bg-wolf-blue/20 text-wolf-blue text-sm font-semibold hover:bg-wolf-blue/30 transition-colors"
          aria-label="User menu"
        >
          T
        </button>
      </div>
    </header>
  );
}
