'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Calendar,
  ChevronLeft,
  Command,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { OnboardingProvider } from '@/components/onboarding/onboarding-provider';
import { WelcomeTour } from '@/components/onboarding/welcome-tour';
import { HelpPanel } from '@/components/onboarding/help-panel';
import { SessionProvider, signOut, useSession } from 'next-auth/react';

/* ──────────────────────────────────────────────
   Demo data for command palette
   ────────────────────────────────────────────── */

const DEMO_CMD_GUESTS = [
  { id: '1', name: 'Dan Niles', categoryTags: ['analyst', 'macro', 'stocks', 'tech'], temperatureTags: ['great_energy', 'knowledgeable', 'professional'], daysSinceLastAppearance: 13 },
  { id: '2', name: 'Raoul Pal', categoryTags: ['macro', 'crypto'], temperatureTags: ['great_energy', 'knowledgeable'], daysSinceLastAppearance: 22 },
  { id: '3', name: 'Scott Melker', categoryTags: ['trader', 'crypto'], temperatureTags: ['great_energy', 'professional'], daysSinceLastAppearance: 7 },
  { id: '4', name: 'Crypto Kaleo', categoryTags: ['trader', 'crypto'], temperatureTags: ['great_energy'], daysSinceLastAppearance: 35 },
  { id: '5', name: 'GCR', categoryTags: ['trader', 'crypto', 'defi'], temperatureTags: ['unpredictable'], daysSinceLastAppearance: null },
  { id: '6', name: 'Hsaka', categoryTags: ['trader', 'crypto'], temperatureTags: ['knowledgeable'], daysSinceLastAppearance: 45 },
  { id: '7', name: 'Lyn Alden', categoryTags: ['analyst', 'macro', 'bitcoin'], temperatureTags: ['knowledgeable', 'professional'], daysSinceLastAppearance: 30 },
  { id: '8', name: 'Peter Schiff', categoryTags: ['analyst', 'macro', 'stocks'], temperatureTags: ['great_energy', 'unpredictable'], daysSinceLastAppearance: 60 },
  { id: '9', name: 'Jim Bianco', categoryTags: ['analyst', 'macro'], temperatureTags: ['knowledgeable', 'professional'], daysSinceLastAppearance: 40 },
  { id: '10', name: 'Zack Guzman', categoryTags: ['reporter', 'stocks', 'tech'], temperatureTags: ['professional'], daysSinceLastAppearance: 15 },
  { id: '11', name: 'Kate Rooney', categoryTags: ['reporter', 'stocks'], temperatureTags: ['professional'], daysSinceLastAppearance: null },
  { id: '12', name: 'Anthony Pompliano', categoryTags: ['influencer', 'crypto', 'bitcoin'], temperatureTags: ['great_energy'], daysSinceLastAppearance: 5 },
];

const DEMO_CMD_SHOWS = [
  { id: '1', name: 'Wolf Financial Daily Space' },
  { id: '2', name: 'Wolf Bitcoin Weekly' },
  { id: '3', name: 'Wolf Trading Live' },
  { id: '4', name: 'Wolf Interviews' },
  { id: '5', name: 'Wolf After Hours' },
];

/* ──────────────────────────────────────────────
   Navigation links
   ────────────────────────────────────────────── */

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/guests', label: 'Guests', icon: Users },
  { href: '/shows', label: 'Shows', icon: Tv },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/invites', label: 'Invites', icon: Mail },
];

/* ──────────────────────────────────────────────
   Sidebar
   ────────────────────────────────────────────── */

function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        />
      )}

      <aside
        className="fixed top-0 left-0 z-50 flex h-dvh flex-col transition-all duration-300 ease-in-out md:relative md:z-auto"
        style={{
          width: collapsed ? '72px' : '260px',
          backgroundColor: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-subtle)',
          transform: mobileOpen ? 'translateX(0)' : undefined,
        }}
        /* On mobile, slide in/out */
        data-mobile-open={mobileOpen}
      >
        {/* ─── Brand ─── */}
        <div
          className="flex h-16 items-center gap-3 px-5"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          {/* Wolf logo */}
          <Link href="/" className="flex items-center gap-2">
            <svg
              width={collapsed ? 28 : 80}
              height={collapsed ? 14 : 20}
              viewBox="0 0 109 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Wolf Financial"
              style={{ color: 'var(--text-primary)' }}
            >
              <g clipPath="url(#wf-logo-layout)">
                <path d="M65.5408 19.9981L71.9884 0.000488281H62.649L60.712 6.30338C61.6284 8.03584 62.1332 10.0268 62.1332 12.1938C62.1332 17.9247 59.17 22.9791 54.6924 25.8995L54.0449 28.0005H76.1148L78.2713 19.9981H65.5408Z" fill="currentColor"/>
                <path d="M43.7611 0.0774869H34.2187L26.7505 13.3872L25.8451 0.000488281H17.8611L9.83871 13.3872L9.48752 0.0774869H0L1.58034 28.0005H9.64116L18.1794 14.2177L19.3646 28.0005H27.4255L32.4189 19.5581C32.0622 18.3867 31.8757 17.1272 31.8757 15.8072C31.8757 8.33834 36.9075 2.02445 43.7611 0.0774869Z" fill="currentColor"/>
                <path d="M105.905 7.99735L108.062 0.000488281H84.6749L77.1738 28.0005H86.5132L88.9441 18.8377H101.998L103.952 11.5613H90.903L91.8578 7.99735H105.905Z" fill="currentColor"/>
                <path d="M60.23 7.88215C58.4576 3.46023 53.9525 0.550781 48.2348 0.550781C46.4459 0.550781 44.7339 0.858776 43.1371 1.43077C37.2218 3.52623 32.9746 9.18013 32.9746 15.8075C32.9746 16.638 33.0569 17.441 33.216 18.211C34.33 23.6834 39.2685 27.4508 45.7765 27.4508C49.3432 27.4508 52.6246 26.2243 55.2256 24.1564C58.7649 21.3679 61.0366 17.0395 61.0366 12.1941C61.0366 10.6486 60.7513 9.19663 60.23 7.88215ZM48.3555 20.2844C48.4433 20.0699 48.4981 19.8554 48.5201 19.6409C48.5091 19.6519 48.4981 19.6574 48.4817 19.6574C48.4981 19.6189 48.5146 19.5749 48.5256 19.5364C48.542 19.5089 48.5475 19.4869 48.5585 19.4594C48.6189 19.2889 48.6683 19.1185 48.6957 18.948H48.7012C48.7341 18.7665 48.756 18.585 48.756 18.409C48.756 18.398 48.756 18.387 48.756 18.376C48.8164 17.936 48.8164 17.4905 48.8658 16.957C48.9316 16.2585 49.7054 15.4445 49.9907 14.7955L51.1046 13.646C51.132 13.5195 51.143 12.9476 51.0717 12.8761C50.9619 12.7551 50.6986 13.1126 50.5669 13.1401C50.5559 13.0906 50.5614 13.0521 50.5669 13.0081C50.6382 12.7551 51.1156 11.9906 51.1101 11.8091C51.0168 11.5726 50.8248 10.2911 50.7095 10.1921C50.6931 10.1811 50.4406 10.0711 50.4242 10.0711L48.4158 11.5561C47.2635 11.4516 46.1606 11.7431 45.2716 12.4966C44.8381 12.5516 44.4101 12.6561 43.9821 12.7166C43.8175 12.7386 43.4718 12.7331 43.3456 12.7826C43.3181 12.7936 43.3072 12.8101 43.3181 12.8376C43.3456 12.9256 43.5212 13.1126 43.587 13.1951C43.6419 13.2666 43.8285 13.4041 43.7791 13.4976C43.7352 13.5745 42.2811 13.9925 42.0835 14.031C42.0286 14.097 42.5115 14.6525 42.5883 14.735C42.8353 14.988 43.1426 15.241 43.4498 15.4115V15.5215L42.956 16.0715C42.956 16.0715 42.934 16.088 42.9231 16.0935C42.6652 16.253 42.4237 16.429 42.2042 16.6105C42.0451 16.7425 41.8969 16.8745 41.7598 17.0175C41.6116 17.166 41.4744 17.32 41.3537 17.474C41.0464 16.748 40.8818 15.9175 40.8818 14.999C40.8818 11.3141 43.587 7.37066 47.6092 7.37066C50.8961 7.37066 53.1075 9.63662 53.1075 13.0026C53.1075 16.044 51.2583 19.2669 48.3445 20.2844H48.3555Z" fill="currentColor"/>
                <path d="M48.5244 19.5361C48.5299 19.5746 48.5244 19.6076 48.5189 19.6406C48.5079 19.6516 48.4969 19.6571 48.4805 19.6571C48.4969 19.6186 48.5134 19.5746 48.5244 19.5361Z" fill="currentColor"/>
              </g>
              <defs>
                <clipPath id="wf-logo-layout">
                  <rect width="108.061" height="28" fill="white"/>
                </clipPath>
              </defs>
            </svg>
            {!collapsed && (
              <span
                className="text-xs font-semibold tracking-[0.2em] opacity-50"
                style={{ color: 'var(--text-primary)' }}
              >
                CRM
              </span>
            )}
          </Link>

          {/* Close button — mobile only */}
          <button
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg md:hidden"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* ─── Nav links ─── */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || (href !== '/' && pathname.startsWith(href));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onClose}
                    className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150"
                    style={{
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                      backgroundColor: active ? 'color-mix(in srgb, var(--accent) 10%, transparent)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      if (!active) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Icon size={20} strokeWidth={1.8} />
                    {!collapsed && <span>{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ─── Collapse toggle (desktop) ─── */}
        <div
          className="hidden items-center px-3 py-3 md:flex"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          {/* The parent DashboardLayout handles the actual toggle;
              we just render the button and let the onClick bubble up
              via the onClose prop repurposed — see layout below */}
        </div>
      </aside>

      {/* Mobile styles: hide on md+ when mobileOpen is false handled by fixed + transform */}
      <style jsx>{`
        aside {
          /* Default: hidden off-screen on mobile */
          @media (max-width: 767px) {
            transform: translateX(-100%);
          }
        }
        aside[data-mobile-open='true'] {
          @media (max-width: 767px) {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
}

/* ──────────────────────────────────────────────
   Topbar
   ────────────────────────────────────────────── */

function Topbar({
  onMenuClick,
  onCollapseToggle,
  sidebarCollapsed,
  onSearchOpen,
}: {
  onMenuClick: () => void;
  onCollapseToggle: () => void;
  sidebarCollapsed: boolean;
  onSearchOpen: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  /* Notification dropdown state */
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifButtonRef = useRef<HTMLButtonElement>(null);

  /* Profile dropdown state */
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  /* Session data */
  const { data: session } = useSession();
  const userName = session?.user?.name || 'User';
  const userEmail = session?.user?.email || '';
  const userInitials = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);


  /* Notification data with unread tracking */
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New guest submitted', message: 'Alex Thompson filled out the intake form', time: '2 min ago', unread: true },
    { id: 2, title: 'Show reminder', message: 'Wolf Daily Space starts in 1 hour', time: '58 min ago', unread: true },
    { id: 3, title: 'Invite accepted', message: 'Dan Niles confirmed for Thursday\'s show', time: '3 hours ago', unread: false },
    { id: 4, title: 'Rating needed', message: 'Rate guests from yesterday\'s Wolf Trading Live', time: '1 day ago', unread: false },
    { id: 5, title: 'Follow-up reminder', message: 'Raoul Pal hasn\'t been contacted in 30 days', time: '2 days ago', unread: false },
  ]);

  const hasUnread = notifications.some(n => n.unread);

  /* Outside-click detection for notifications */
  useEffect(() => {
    if (!notificationsOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        notifRef.current && !notifRef.current.contains(e.target as Node) &&
        notifButtonRef.current && !notifButtonRef.current.contains(e.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notificationsOpen]);

  /* Outside-click detection for profile */
  useEffect(() => {
    if (!profileOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        profileRef.current && !profileRef.current.contains(e.target as Node) &&
        profileButtonRef.current && !profileButtonRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [profileOpen]);

  /* Derive page title from pathname */
  const pageTitle = (() => {
    if (pathname === '/') return 'Dashboard';
    const seg = pathname.split('/').filter(Boolean)[0];
    if (!seg) return 'Dashboard';
    return seg.charAt(0).toUpperCase() + seg.slice(1);
  })();

  return (
    <header
      className="glass sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 px-4 md:px-6"
      style={{ borderBottom: '1px solid var(--border-subtle)' }}
    >
      {/* Hamburger — mobile */}
      <button
        className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl md:hidden"
        style={{ color: 'var(--text-secondary)' }}
        onClick={onMenuClick}
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Collapse toggle — desktop */}
      <button
        className="focus-ring hidden h-9 w-9 items-center justify-center rounded-xl md:flex"
        style={{ color: 'var(--text-secondary)' }}
        onClick={onCollapseToggle}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <ChevronLeft
          size={18}
          className="transition-transform duration-200"
          style={{
            transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Page title / breadcrumb area */}
      <h1
        className="text-base font-semibold"
        style={{ color: 'var(--text-primary)' }}
      >
        {pageTitle}
      </h1>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search trigger */}
      <button
        data-tour="search-button"
        className="focus-ring flex h-9 items-center gap-2 rounded-xl px-3 text-sm"
        style={{
          backgroundColor: 'var(--bg-hover)',
          color: 'var(--text-tertiary)',
          border: '1px solid var(--border-subtle)',
        }}
        onClick={onSearchOpen}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-subtle)';
        }}
      >
        <Search size={15} />
        <span className="hidden sm:inline">Search...</span>
        <kbd
          className="ml-1 hidden rounded-md px-1.5 py-0.5 text-xs font-medium sm:inline-block"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-tertiary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Command size={10} className="mr-0.5 inline" />K
        </kbd>
      </button>

      {/* Notification bell — relative container for dropdown */}
      <div className="relative">
        <button
          ref={notifButtonRef}
          className="focus-ring relative flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Notifications"
          onClick={() => {
            setNotificationsOpen(prev => !prev);
            setProfileOpen(false);
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <Bell size={18} />
          {/* Unread dot */}
          {hasUnread && (
            <span
              className="absolute right-2 top-2 h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--danger)' }}
            />
          )}
        </button>

        {/* Notification dropdown */}
        {notificationsOpen && (
          <div
            ref={notifRef}
            className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto rounded-2xl shadow-2xl z-50"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Notifications</h3>
              <button
                className="text-xs font-medium"
                style={{ color: 'var(--accent)' }}
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
                }}
              >
                Mark all read
              </button>
            </div>
            <div className="py-1">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className="flex gap-3 px-4 py-3 transition-colors cursor-pointer"
                  style={{ backgroundColor: notif.unread ? 'color-mix(in srgb, var(--accent) 5%, transparent)' : 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = notif.unread ? 'color-mix(in srgb, var(--accent) 5%, transparent)' : 'transparent'}
                >
                  {notif.unread && (
                    <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  )}
                  <div className={notif.unread ? '' : 'pl-5'}>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{notif.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{notif.message}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{notif.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Theme toggle */}
      <button
        className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
        style={{ color: 'var(--text-secondary)' }}
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* User avatar — relative container for profile dropdown */}
      <div className="relative">
        <button
          ref={profileButtonRef}
          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
          title={userName}
          onClick={() => {
            setProfileOpen(prev => !prev);
            setNotificationsOpen(false);
          }}
        >
          {userInitials}
        </button>

        {/* Profile dropdown */}
        {profileOpen && (
          <div
            ref={profileRef}
            className="absolute right-0 top-12 w-56 rounded-2xl shadow-2xl z-50 overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
            }}
          >
            {/* User info header */}
            <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{userName}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{userEmail}</p>
            </div>

            {/* Menu items */}
            <div className="py-1">
              {[
                { label: 'Settings', href: '/settings' },
                { label: 'Keyboard shortcuts', href: null },
                { label: 'Help & Support', href: null },
              ].map(item => (
                <a
                  key={item.label}
                  href={item.href || '#'}
                  className="block px-4 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  onClick={() => setProfileOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Sign out */}
            <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button
                className="w-full px-4 py-2.5 text-left text-sm transition-colors"
                style={{ color: 'var(--danger)' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                onClick={() => signOut({ callbackUrl: '/login' })}
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/* ──────────────────────────────────────────────
   Command Palette
   ────────────────────────────────────────────── */

function CommandPalette({
  open,
  onClose,
  guests,
  shows,
}: {
  open: boolean;
  onClose: () => void;
  guests: { id: string; name: string; categoryTags?: string[]; temperatureTags?: string[]; daysSinceLastAppearance?: number | null }[];
  shows: { id: string; name: string }[];
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  /* Focus input when opened */
  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handler);
      return () => document.removeEventListener('keydown', handler);
    }
  }, [open, onClose]);

  if (!open) return null;

  const q = query.toLowerCase();
  const filteredGuests = guests.filter((g) =>
    g.name.toLowerCase().includes(q),
  );
  const filteredShows = shows.filter((s) =>
    s.name.toLowerCase().includes(q),
  );
  const hasResults = filteredGuests.length > 0 || filteredShows.length > 0;

  /* ── AI-powered guest search ── */
  function aiSearchGuests(query: string) {
    const aq = query.toLowerCase();
    const words = aq.split(/\s+/).filter(Boolean);

    const categoryMap: Record<string, string[]> = {
      'crypto': ['crypto', 'bitcoin', 'defi'],
      'bitcoin': ['bitcoin', 'crypto'],
      'trader': ['trader'],
      'analyst': ['analyst'],
      'macro': ['macro'],
      'stocks': ['stocks'],
      'tech': ['tech'],
      'reporter': ['reporter'],
      'influencer': ['influencer'],
      'defi': ['defi', 'crypto'],
    };

    const tempMap: Record<string, string[]> = {
      'energy': ['great_energy'],
      'energetic': ['great_energy'],
      'high energy': ['great_energy'],
      'knowledgeable': ['knowledgeable'],
      'professional': ['professional'],
      'unpredictable': ['unpredictable'],
      'entertaining': ['great_energy', 'unpredictable'],
    };

    const recencyWords = ['inactive', 'while', 'long time', 'hasn\'t been', 'absent', 'missing'];

    const scored = guests.map(guest => {
      let score = 0;
      const reasons: string[] = [];

      // Category matching
      for (const word of words) {
        const mapped = categoryMap[word];
        if (mapped && guest.categoryTags?.some(t => mapped.includes(t))) {
          score += 30;
          reasons.push(word);
        }
      }

      // Temperature matching
      for (const [phrase, tags] of Object.entries(tempMap)) {
        if (aq.includes(phrase) && guest.temperatureTags?.some(t => tags.includes(t))) {
          score += 25;
          reasons.push(phrase);
        }
      }

      // Recency matching
      if (recencyWords.some(w => aq.includes(w)) && (guest.daysSinceLastAppearance ?? 0) > 30) {
        score += 20;
        reasons.push(`${guest.daysSinceLastAppearance}d since last`);
      }

      // Name matching
      if (guest.name.toLowerCase().includes(aq)) {
        score += 50;
        reasons.push('name match');
      }

      return { guest, score, reasons };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

    return scored;
  }

  const words = q.split(/\s+/).filter(Boolean);
  const isAiQuery = words.length > 2 || ['find', 'show', 'who', 'get', 'give'].some(w => q.startsWith(w));
  const aiResults = isAiQuery && q.length > 4 ? aiSearchGuests(q) : [];

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      {/* Palette container */}
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
        }}
      >
        {/* Search input row */}
        <div
          className="flex items-center gap-3 px-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <Search size={18} style={{ color: 'var(--text-tertiary)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guests, shows, or actions..."
            className="h-12 flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <kbd
            className="rounded-md px-1.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-tertiary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto px-2 py-2">
          {/* AI Suggestions section */}
          {aiResults.length > 0 && (
            <div>
              <p
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent)' }}
              >
                <Sparkles size={12} />
                AI Suggestions
              </p>
              {aiResults.map(({ guest, reasons }) => (
                <Link
                  key={`ai-${guest.id}`}
                  href={`/guests/${guest.id}`}
                  onClick={onClose}
                  className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--accent) 15%, transparent)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Sparkles size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{guest.name}</p>
                    <p
                      className="truncate text-xs"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {reasons.join(' \u00B7 ')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Guests section */}
          {filteredGuests.length > 0 && (
            <div>
              <p
                className="px-3 py-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Guests
              </p>
              {filteredGuests.map((g) => (
                <Link
                  key={g.id}
                  href={`/guests/${g.id}`}
                  onClick={onClose}
                  className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--accent) 15%, transparent)',
                      color: 'var(--accent)',
                    }}
                  >
                    {g.name.charAt(0)}
                  </div>
                  {g.name}
                </Link>
              ))}
            </div>
          )}

          {/* Shows section */}
          {filteredShows.length > 0 && (
            <div className={filteredGuests.length > 0 ? 'mt-2' : ''}>
              <p
                className="px-3 py-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Shows
              </p>
              {filteredShows.map((s) => (
                <Link
                  key={s.id}
                  href={`/shows`}
                  onClick={onClose}
                  className="focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--success) 15%, transparent)',
                      color: 'var(--success)',
                    }}
                  >
                    <Tv size={14} />
                  </div>
                  {s.name}
                </Link>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!hasResults && aiResults.length === 0 && query.length > 0 && (
            <p
              className="py-8 text-center text-sm"
              style={{ color: 'var(--text-tertiary)' }}
            >
              No results for &ldquo;{query}&rdquo;
            </p>
          )}

          {/* Default hint */}
          {!hasResults && query.length === 0 && (
            <div className="py-8 text-center">
              <p
                className="text-sm"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Start typing to search guests and shows...
              </p>
              <p
                className="mt-2 text-xs"
                style={{ color: 'var(--text-tertiary)', opacity: 0.7 }}
              >
                {'\uD83D\uDCA1'} Try: &ldquo;find me a crypto trader with high energy&rdquo;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Dashboard Layout
   ────────────────────────────────────────────── */

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  /* Global CMD+K listener */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  /* Lock body scroll when mobile sidebar or command palette is open */
  useEffect(() => {
    if (mobileOpen || cmdOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, cmdOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const closeCmdPalette = useCallback(() => setCmdOpen(false), []);

  return (
    <SessionProvider>
      <OnboardingProvider>
        <div className="flex h-dvh" style={{ backgroundColor: 'var(--bg)' }}>
        {/* Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileOpen}
          onClose={closeMobile}
        />

        {/* Main column */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar
            onMenuClick={() => setMobileOpen(true)}
            onCollapseToggle={() => setSidebarCollapsed((c) => !c)}
            sidebarCollapsed={sidebarCollapsed}
            onSearchOpen={() => setCmdOpen(true)}
          />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>

        {/* Command Palette */}
        <CommandPalette
          open={cmdOpen}
          onClose={closeCmdPalette}
          guests={DEMO_CMD_GUESTS}
          shows={DEMO_CMD_SHOWS}
        />

        {/* Onboarding */}
        <WelcomeTour />
        <HelpPanel />
        </div>
      </OnboardingProvider>
    </SessionProvider>
  );
}
