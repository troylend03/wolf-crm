"use client";

import { useState } from "react";
import { Popover } from "@base-ui-components/react/popover";
import {
  Bell,
  UserPlus,
  CalendarCheck,
  Mail,
  AlertCircle,
  CheckCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "guest" | "calendar" | "invite" | "alert";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

interface NotificationCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactElement<Record<string, unknown>>;
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    type: "guest",
    title: "New guest response",
    body: "Sarah Chen confirmed for The Wolf Den on Friday.",
    timestamp: "5m ago",
    read: false,
  },
  {
    id: "2",
    type: "invite",
    title: "Invite opened",
    body: "Alex Thompson opened your invite email.",
    timestamp: "23m ago",
    read: false,
  },
  {
    id: "3",
    type: "calendar",
    title: "Upcoming recording",
    body: "Crypto Town Hall starts in 2 hours.",
    timestamp: "1h ago",
    read: false,
  },
  {
    id: "4",
    type: "alert",
    title: "Content block unfilled",
    body: "Tomorrow's 2PM slot still needs a guest.",
    timestamp: "3h ago",
    read: true,
  },
  {
    id: "5",
    type: "guest",
    title: "Guest profile updated",
    body: "Mike Rodriguez reached 100K followers on X.",
    timestamp: "5h ago",
    read: true,
  },
];

const typeIcons: Record<Notification["type"], React.ElementType> = {
  guest: UserPlus,
  calendar: CalendarCheck,
  invite: Mail,
  alert: AlertCircle,
};

const typeColors: Record<Notification["type"], string> = {
  guest: "text-green-400 bg-green-400/10",
  calendar: "text-blue-400 bg-blue-400/10",
  invite: "text-purple-400 bg-purple-400/10",
  alert: "text-orange-400 bg-orange-400/10",
};

export function NotificationCenter({
  open,
  onOpenChange,
  children,
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger render={children} />

      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={8}>
          <Popover.Popup className="w-80 sm:w-96 rounded-xl border border-border-subtle bg-bg-card shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-text-muted" />
                <Popover.Title className="text-sm font-semibold text-text-primary">
                  Notifications
                </Popover.Title>
                {unreadCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs text-text-muted hover:text-wolf-blue transition-colors"
                >
                  <CheckCheck size={14} />
                  Mark all read
                </button>
              )}
            </div>

            {/* Notification list */}
            <div className="max-h-[400px] overflow-y-auto overscroll-contain">
              {notifications.length === 0 ? (
                <div className="py-10 text-center text-sm text-text-muted">
                  No notifications
                </div>
              ) : (
                notifications.map((notification) => {
                  const Icon = typeIcons[notification.type];
                  const colorClass = typeColors[notification.type];

                  return (
                    <button
                      key={notification.id}
                      onClick={() => markAsRead(notification.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-bg-elevated border-b border-border-subtle last:border-b-0",
                        !notification.read && "bg-[#0E61FC]/[0.03]"
                      )}
                    >
                      {/* Type icon */}
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          colorClass
                        )}
                      >
                        <Icon size={16} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center gap-2">
                          <p
                            className={cn(
                              "text-sm font-medium truncate",
                              notification.read
                                ? "text-text-secondary"
                                : "text-text-primary"
                            )}
                          >
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-wolf-blue" />
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-text-muted line-clamp-2">
                          {notification.body}
                        </p>
                        <p className="mt-1 text-[11px] text-text-muted">
                          {notification.timestamp}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-border-subtle px-4 py-2">
              <button className="w-full text-center text-xs font-medium text-wolf-blue hover:text-wolf-blue-hover transition-colors py-1">
                View all notifications
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
