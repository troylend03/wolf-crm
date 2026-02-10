"use client";

import { useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { NotificationCenter } from "./notification-center";
import { cn } from "@/lib/utils";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/calendar": "Calendar",
  "/guests": "Guests",
  "/invites": "Invites",
  "/shows": "Shows",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Static unread count for now (matches mock data in NotificationCenter)
  const unreadCount = 3;

  const pageTitle = pageTitles[pathname] || "Wolf CRM";

  const handleMenuToggle = useCallback(() => {
    setMobileSidebarOpen((prev) => !prev);
  }, []);

  const handleMobileClose = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const handleSearchOpen = useCallback(() => {
    setCommandPaletteOpen(true);
  }, []);

  const handleNotificationsOpen = useCallback(() => {
    setNotificationsOpen((prev) => !prev);
  }, []);

  // Public routes without sidebar/topbar
  if (pathname.startsWith("/intake")) {
    return <>{children}</>;
  }

  // Build the notification bell wrapped in the NotificationCenter popover
  const notificationSlot = (
    <NotificationCenter
      open={notificationsOpen}
      onOpenChange={setNotificationsOpen}
    >
      <button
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
    </NotificationCenter>
  );

  return (
    <>
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={handleMobileClose}
      />

      {/* Main content area, offset by sidebar width */}
      <div
        className={cn(
          "min-h-screen transition-all duration-200",
          sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-64"
        )}
      >
        {/* Topbar */}
        <Topbar
          title={pageTitle}
          onMenuToggle={handleMenuToggle}
          onSearchOpen={handleSearchOpen}
          onNotificationsOpen={handleNotificationsOpen}
          unreadCount={unreadCount}
          notificationSlot={notificationSlot}
        />

        {/* Page content */}
        <main className="p-4 sm:p-6">{children}</main>
      </div>

      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
      />
    </>
  );
}
