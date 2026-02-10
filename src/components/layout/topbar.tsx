'use client';

import { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { NotificationCenter } from './notification-center';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

interface TopbarProps {
  onMenuToggle: () => void;
}

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function Topbar({ onMenuToggle }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const bellRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* Close dropdown on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        notificationsOpen &&
        bellRef.current &&
        dropdownRef.current &&
        !bellRef.current.contains(e.target as Node) &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notificationsOpen]);

  /* Trigger CMD+K */
  const openCommandPalette = () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      code: 'KeyK',
      metaKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  return (
    <header
      className="glass sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b px-4"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      {/* ── Left: hamburger ── */}
      <div className="flex items-center gap-2">
        <button
          onClick={onMenuToggle}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* ── Right: actions ── */}
      <div className="flex items-center gap-1">
        {/* Search / CMD+K */}
        <button
          onClick={openCommandPalette}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-3 text-sm transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          aria-label="Search"
        >
          <Search className="h-[18px] w-[18px]" />
          <span
            className="hidden items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs sm:flex"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-tertiary)',
            }}
          >
            <kbd className="font-sans">&#8984;</kbd>
            <kbd className="font-sans">K</kbd>
          </span>
        </button>

        {/* Notification bell */}
        <div className="relative">
          <button
            ref={bellRef}
            onClick={() => setNotificationsOpen((prev) => !prev)}
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {hasUnread && (
              <span
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--danger)' }}
              />
            )}
          </button>

          {/* Notification dropdown */}
          {notificationsOpen && (
            <div ref={dropdownRef}>
              <NotificationCenter
                onClose={() => setNotificationsOpen(false)}
                onUnreadChange={setHasUnread}
              />
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>

        {/* User avatar */}
        <button
          className="ml-1 flex min-h-[44px] min-w-[44px] items-center justify-center"
          aria-label="User menu"
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--accent) 15%, transparent)',
              color: 'var(--accent)',
            }}
          >
            WF
          </div>
        </button>
      </div>
    </header>
  );
}
