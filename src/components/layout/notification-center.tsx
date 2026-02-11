'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Bell, BellOff } from 'lucide-react';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface NotificationCenterProps {
  onClose: () => void;
  onUnreadChange?: (hasUnread: boolean) => void;
}

/* ──────────────────────────────────────────────
   Demo data
   ────────────────────────────────────────────── */

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: '0',
    title: 'Post-show thank yous needed',
    message: 'Wolf Financial Daily Space completed with 3 guests. Send thank you messages.',
    time: 'Just now',
    read: false,
  },
  {
    id: '1',
    title: 'New guest added',
    message: 'Alex Thompson was added to your guest database via QR code intake.',
    time: '2 min ago',
    read: false,
  },
  {
    id: '2',
    title: 'Show scheduled',
    message: 'Wolf Den Live is scheduled for tomorrow at 3:00 PM EST.',
    time: '15 min ago',
    read: false,
  },
  {
    id: '3',
    title: 'Invite accepted',
    message: 'Sarah Chen accepted the invite for Crypto Roundtable.',
    time: '1 hour ago',
    read: false,
  },
  {
    id: '4',
    title: 'Quality score updated',
    message: 'Marcus Rivera quality score updated to 9.2 after latest appearance.',
    time: '3 hours ago',
    read: true,
  },
  {
    id: '5',
    title: 'Re-invite suggestion',
    message: 'Consider re-inviting Jordan Lee — last appeared 45 days ago.',
    time: '1 day ago',
    read: true,
  },
];

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function NotificationCenter({
  onClose,
  onUnreadChange,
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(
    INITIAL_NOTIFICATIONS,
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  /* Notify parent of unread state changes */
  useEffect(() => {
    onUnreadChange?.(unreadCount > 0);
  }, [unreadCount, onUnreadChange]);

  /* Mark single notification as read */
  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  /* Mark all as read */
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return (
    <div
      className="absolute right-0 top-full mt-2 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border shadow-xl"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center justify-between border-b px-4 py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <h3
            className="text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span
              className="flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {unreadCount}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors"
            style={{ color: 'var(--accent)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                'color-mix(in srgb, var(--accent) 10%, transparent)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Check className="h-3 w-3" />
            Mark all read
          </button>
        )}
      </div>

      {/* ── Notification list ── */}
      <div className="max-h-[380px] overflow-y-auto overscroll-contain">
        {notifications.every((n) => n.read) ? (
          /* Empty state */
          <div className="flex flex-col items-center gap-2 px-4 py-10">
            <BellOff
              className="h-8 w-8"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              All caught up
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--text-tertiary)' }}
            >
              No new notifications at this time.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              onClick={() => markAsRead(notification.id)}
              className="flex w-full gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: notification.read
                  ? 'transparent'
                  : 'color-mix(in srgb, var(--accent) 4%, transparent)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = notification.read
                  ? 'transparent'
                  : 'color-mix(in srgb, var(--accent) 4%, transparent)';
              }}
            >
              {/* Unread indicator */}
              <div className="flex shrink-0 pt-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: notification.read
                      ? 'transparent'
                      : 'var(--accent)',
                  }}
                />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-medium"
                  style={{
                    color: notification.read
                      ? 'var(--text-secondary)'
                      : 'var(--text-primary)',
                  }}
                >
                  {notification.title}
                </p>
                <p
                  className="mt-0.5 line-clamp-2 text-xs leading-relaxed"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {notification.message}
                </p>
                <p
                  className="mt-1 text-[11px]"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {notification.time}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
