'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Radio,
  CalendarDays,
  Send,
  BarChart3,
  Settings,
  X,
  Scissors,
  ExternalLink,
} from 'lucide-react';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

/* ──────────────────────────────────────────────
   Navigation items
   ────────────────────────────────────────────── */

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Guests', href: '/guests', icon: Users },
  { label: 'Shows', href: '/shows', icon: Radio },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Invites', href: '/invites', icon: Send },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
] as const;

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const handleLinkClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      onToggle();
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {!collapsed && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 z-50 flex h-full w-[260px] flex-col
          border-r transition-transform duration-300 ease-in-out
          md:relative md:z-auto md:translate-x-0
          ${collapsed ? '-translate-x-full' : 'translate-x-0'}
        `}
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* ── Logo area ── */}
        <div className="flex h-16 items-center justify-between px-5">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={handleLinkClick}
          >
            <svg
              width="80"
              height="20"
              viewBox="0 0 109 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Wolf Financial"
              style={{ color: 'var(--text-primary)' }}
            >
              <g clipPath="url(#wf-logo-sidebar)">
                <path d="M65.5408 19.9981L71.9884 0.000488281H62.649L60.712 6.30338C61.6284 8.03584 62.1332 10.0268 62.1332 12.1938C62.1332 17.9247 59.17 22.9791 54.6924 25.8995L54.0449 28.0005H76.1148L78.2713 19.9981H65.5408Z" fill="currentColor"/>
                <path d="M43.7611 0.0774869H34.2187L26.7505 13.3872L25.8451 0.000488281H17.8611L9.83871 13.3872L9.48752 0.0774869H0L1.58034 28.0005H9.64116L18.1794 14.2177L19.3646 28.0005H27.4255L32.4189 19.5581C32.0622 18.3867 31.8757 17.1272 31.8757 15.8072C31.8757 8.33834 36.9075 2.02445 43.7611 0.0774869Z" fill="currentColor"/>
                <path d="M105.905 7.99735L108.062 0.000488281H84.6749L77.1738 28.0005H86.5132L88.9441 18.8377H101.998L103.952 11.5613H90.903L91.8578 7.99735H105.905Z" fill="currentColor"/>
                <path d="M60.23 7.88215C58.4576 3.46023 53.9525 0.550781 48.2348 0.550781C46.4459 0.550781 44.7339 0.858776 43.1371 1.43077C37.2218 3.52623 32.9746 9.18013 32.9746 15.8075C32.9746 16.638 33.0569 17.441 33.216 18.211C34.33 23.6834 39.2685 27.4508 45.7765 27.4508C49.3432 27.4508 52.6246 26.2243 55.2256 24.1564C58.7649 21.3679 61.0366 17.0395 61.0366 12.1941C61.0366 10.6486 60.7513 9.19663 60.23 7.88215ZM48.3555 20.2844C48.4433 20.0699 48.4981 19.8554 48.5201 19.6409C48.5091 19.6519 48.4981 19.6574 48.4817 19.6574C48.4981 19.6189 48.5146 19.5749 48.5256 19.5364C48.542 19.5089 48.5475 19.4869 48.5585 19.4594C48.6189 19.2889 48.6683 19.1185 48.6957 18.948H48.7012C48.7341 18.7665 48.756 18.585 48.756 18.409C48.756 18.398 48.756 18.387 48.756 18.376C48.8164 17.936 48.8164 17.4905 48.8658 16.957C48.9316 16.2585 49.7054 15.4445 49.9907 14.7955L51.1046 13.646C51.132 13.5195 51.143 12.9476 51.0717 12.8761C50.9619 12.7551 50.6986 13.1126 50.5669 13.1401C50.5559 13.0906 50.5614 13.0521 50.5669 13.0081C50.6382 12.7551 51.1156 11.9906 51.1101 11.8091C51.0168 11.5726 50.8248 10.2911 50.7095 10.1921C50.6931 10.1811 50.4406 10.0711 50.4242 10.0711L48.4158 11.5561C47.2635 11.4516 46.1606 11.7431 45.2716 12.4966C44.8381 12.5516 44.4101 12.6561 43.9821 12.7166C43.8175 12.7386 43.4718 12.7331 43.3456 12.7826C43.3181 12.7936 43.3072 12.8101 43.3181 12.8376C43.3456 12.9256 43.5212 13.1126 43.587 13.1951C43.6419 13.2666 43.8285 13.4041 43.7791 13.4976C43.7352 13.5745 42.2811 13.9925 42.0835 14.031C42.0286 14.097 42.5115 14.6525 42.5883 14.735C42.8353 14.988 43.1426 15.241 43.4498 15.4115V15.5215L42.956 16.0715C42.956 16.0715 42.934 16.088 42.9231 16.0935C42.6652 16.253 42.4237 16.429 42.2042 16.6105C42.0451 16.7425 41.8969 16.8745 41.7598 17.0175C41.6116 17.166 41.4744 17.32 41.3537 17.474C41.0464 16.748 40.8818 15.9175 40.8818 14.999C40.8818 11.3141 43.587 7.37066 47.6092 7.37066C50.8961 7.37066 53.1075 9.63662 53.1075 13.0026C53.1075 16.044 51.2583 19.2669 48.3445 20.2844H48.3555Z" fill="currentColor"/>
                <path d="M48.5244 19.5361C48.5299 19.5746 48.5244 19.6076 48.5189 19.6406C48.5079 19.6516 48.4969 19.6571 48.4805 19.6571C48.4969 19.6186 48.5134 19.5746 48.5244 19.5361Z" fill="currentColor"/>
              </g>
              <defs>
                <clipPath id="wf-logo-sidebar">
                  <rect width="108.061" height="28" fill="white"/>
                </clipPath>
              </defs>
            </svg>
            <span
              className="text-xs font-semibold tracking-[0.2em] opacity-50"
              style={{ color: 'var(--text-primary)' }}
            >
              CRM
            </span>
          </Link>

          {/* Close button — mobile only */}
          <button
            onClick={onToggle}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors md:hidden"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = isActive(href);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={handleLinkClick}
                    className={`
                      group flex min-h-[44px] items-center gap-3 rounded-xl px-3
                      text-[14px] font-medium transition-colors duration-200
                    `}
                    style={{
                      color: active
                        ? 'var(--accent)'
                        : 'var(--text-secondary)',
                      backgroundColor: active
                        ? 'color-mix(in srgb, var(--accent) 10%, transparent)'
                        : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.backgroundColor =
                          'var(--bg-hover)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'var(--text-secondary)';
                      }
                    }}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ── Divider ── */}
          <div
            className="mx-3 my-3 h-px"
            style={{ backgroundColor: 'var(--border-subtle)' }}
          />

          {/* ── Resources ── */}
          <p
            className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Resources
          </p>
          <ul className="flex flex-col gap-1">
            <li>
              <a
                href="https://forms.wolf.financial/clipping-request"
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  group flex min-h-[44px] items-center gap-3 rounded-xl px-3
                  text-[14px] font-medium transition-colors duration-200
                `}
                style={{
                  color: 'var(--text-secondary)',
                  backgroundColor: 'transparent',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                <Scissors className="h-[18px] w-[18px] shrink-0" />
                Clipping Requests
                <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-40" />
              </a>
            </li>
          </ul>
        </nav>

        {/* ── Bottom area ── */}
        <div
          className="border-t px-4 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--accent) 15%, transparent)',
                color: 'var(--accent)',
              }}
            >
              WF
            </div>
            <div className="min-w-0">
              <p
                className="truncate text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Wolf Financial
              </p>
              <p
                className="truncate text-xs"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Content CRM
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
