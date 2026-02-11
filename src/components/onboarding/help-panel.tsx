'use client';

import { useMemo } from 'react';
import {
  HelpCircle,
  X,
  ChevronRight,
  Command,
  Keyboard,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import { useOnboarding } from './onboarding-provider';

/* ──────────────────────────────────────────────
   Help content per page
   ────────────────────────────────────────────── */

interface FeatureHelp {
  label: string;
  description: string;
}

interface PageHelp {
  title: string;
  description: string;
  features: FeatureHelp[];
  relatedPages: { label: string; href: string }[];
}

const HELP_CONTENT: Record<string, PageHelp> = {
  '/': {
    title: 'Dashboard',
    description:
      'Your daily overview. Key metrics, upcoming shows, thank-you reminders, and follow-up tasks.',
    features: [
      {
        label: 'Stat Cards',
        description:
          'Track total guests, new additions, appearances, fill rate, and response rate at a glance.',
      },
      {
        label: 'Upcoming Shows',
        description:
          'Shows happening soon with guest slot progress bars.',
      },
      {
        label: 'Post-Show Thank Yous',
        description:
          'Send thank-you DMs to guests after shows finish. Keeps relationships warm.',
      },
      {
        label: 'Follow-Up Queue',
        description:
          'Guests who need re-engagement — no response, stale contact, or retention check-in.',
      },
      {
        label: 'Recent Activity',
        description:
          'Live feed of invites, ratings, new guests, and completed shows.',
      },
      {
        label: 'FAB Button (+)',
        description:
          'Quick-add a new guest from any page.',
      },
    ],
    relatedPages: [
      { label: 'Guests', href: '/guests' },
      { label: 'Invites', href: '/invites' },
      { label: 'Calendar', href: '/calendar' },
    ],
  },
  '/guests': {
    title: 'Guest CRM',
    description:
      'Your complete guest database. Everyone who has appeared on, been invited to, or been scouted for a Wolf show.',
    features: [
      {
        label: 'Search',
        description: 'Search guests by name or X handle.',
      },
      {
        label: 'Filters',
        description:
          'Filter by category, lifecycle stage, quality score, last appearance, source, region, flags, partnerships, and platform.',
      },
      {
        label: 'Watchlist Tab',
        description:
          'Potential guests you\'re tracking but haven\'t invited yet.',
      },
      {
        label: 'Lifecycle Badges',
        description:
          'Each guest has a stage: Prospect, Contacted, Responded, Appeared, Retained, Advocate, Paused, or Churned.',
      },
      {
        label: 'Quality Score',
        description:
          'A 0-10 rating based on on-air performance, reliability, and audience engagement.',
      },
      {
        label: 'Flags',
        description:
          'Blacklisted, Red Flag, or Caution warnings to protect the team.',
      },
    ],
    relatedPages: [
      { label: 'Invites', href: '/invites' },
      { label: 'Shows', href: '/shows' },
    ],
  },
  '/invites': {
    title: 'Invite Queue',
    description:
      'Book guests for upcoming shows. See pending invites, get smart suggestions, and send DMs.',
    features: [
      {
        label: 'Active Invites',
        description:
          'See every pending invite across the team — who sent what, from which account.',
      },
      {
        label: 'Content Blocks',
        description:
          'Upcoming show slots that still need guests booked.',
      },
      {
        label: 'Smart Suggestions',
        description:
          'Guests ranked by 5 factors: Category Match, Quality, Recency, Response Rate, and Followers.',
      },
      {
        label: 'Score Breakdown',
        description:
          'See exactly why each guest scored high or low for this show.',
      },
      {
        label: 'DM Composer',
        description:
          'Send invites directly from the CRM with templates and account selection.',
      },
    ],
    relatedPages: [
      { label: 'Calendar', href: '/calendar' },
      { label: 'Guests', href: '/guests' },
      { label: 'Settings', href: '/settings' },
    ],
  },
  '/calendar': {
    title: 'Content Calendar',
    description:
      'All your shows on a weekly or monthly calendar. Click any block to manage guests.',
    features: [
      {
        label: 'Week / Month Toggle',
        description:
          'Switch between detailed weekly view and high-level monthly overview.',
      },
      {
        label: 'Content Block Cards',
        description:
          'Color-coded by show, with guest count and status indicator.',
      },
      {
        label: 'Detail Panel',
        description:
          'Click any block to see full details: guests, hosts, status, notes.',
      },
      {
        label: 'DST Banner',
        description:
          'Warns when daylight saving time approaches for international scheduling.',
      },
    ],
    relatedPages: [
      { label: 'Shows', href: '/shows' },
      { label: 'Invites', href: '/invites' },
    ],
  },
  '/shows': {
    title: 'Shows',
    description:
      'Manage recurring show templates. Each show has a format, schedule, and guest slot count.',
    features: [
      {
        label: 'Show Cards',
        description:
          'Each card is a recurring show with format, schedule, and guest slots.',
      },
      {
        label: 'Show Format',
        description:
          'Spaces = X audio room. Livestream = live video. Recording = pre-recorded.',
      },
      {
        label: 'Guest Slots',
        description:
          'How many external guests each episode needs. Drives fill rate calculations.',
      },
    ],
    relatedPages: [
      { label: 'Calendar', href: '/calendar' },
      { label: 'Invites', href: '/invites' },
    ],
  },
  '/analytics': {
    title: 'Analytics',
    description:
      'Track guest pipeline performance with funnels, charts, and creator scorecards.',
    features: [
      {
        label: 'Guest Funnel',
        description:
          'Pipeline from Prospect to Advocate. See drop-off between stages.',
      },
      {
        label: 'Weekly Chart',
        description: 'Track guest activity trends week over week.',
      },
      {
        label: 'Creator Scorecards',
        description:
          'Team member performance — guests booked, acceptance rates, average quality.',
      },
    ],
    relatedPages: [
      { label: 'Dashboard', href: '/' },
      { label: 'Guests', href: '/guests' },
    ],
  },
  '/settings': {
    title: 'Settings',
    description:
      'Configure your CRM — DM templates, intake links, notifications, and integrations.',
    features: [
      {
        label: 'General',
        description:
          'Set team name, timezone, and default show format.',
      },
      {
        label: 'DM Templates',
        description:
          'Reusable message templates with variables like {guest_name}, {show_name}, {date}, {time}.',
      },
      {
        label: 'Intake Links',
        description:
          'QR code links for events. Scanned submissions appear in the CRM automatically.',
      },
      {
        label: 'Notifications',
        description:
          'Control email, DM, and in-app alert preferences.',
      },
      {
        label: 'Integrations',
        description:
          'Connect external services like X API.',
      },
    ],
    relatedPages: [
      { label: 'Invites', href: '/invites' },
      { label: 'Guests', href: '/guests' },
    ],
  },
};

const KEYBOARD_SHORTCUTS = [
  { keys: '⌘ K', action: 'Open search / command palette' },
  { keys: 'N', action: 'New guest' },
  { keys: 'I', action: 'Jump to Invites' },
  { keys: '/', action: 'Focus search' },
];

/* Default help for unmatched pages (like /guests/[id]) */
const GUEST_PROFILE_HELP: PageHelp = {
  title: 'Guest Profile',
  description:
    'Full details on a single guest — history, appearances, invites, conversations, and internal tags.',
  features: [
    {
      label: 'Temperature Tags',
      description:
        'Quick labels for how this guest performs on-air: energy, knowledge, professionalism.',
    },
    {
      label: 'Partnership Potential',
      description:
        'Business opportunities: affiliate, client, sponsor, collaborator.',
    },
    {
      label: 'Follower Growth',
      description:
        'Track follower count over time since first contact.',
    },
    {
      label: 'Conversations',
      description:
        'Every DM and email exchanged with this guest across all team accounts.',
    },
    {
      label: 'Appearances',
      description:
        'Every show this guest has been on, with post-show ratings.',
    },
    {
      label: 'Flags',
      description:
        'Blacklisted = banned. Red Flag = serious concern. Caution = minor note.',
    },
  ],
  relatedPages: [
    { label: 'Guests', href: '/guests' },
    { label: 'Invites', href: '/invites' },
  ],
};

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function HelpPanel() {
  const { helpPanelOpen, toggleHelpPanel, startTour, currentPage } =
    useOnboarding();

  const pageHelp = useMemo(() => {
    if (HELP_CONTENT[currentPage]) return HELP_CONTENT[currentPage];
    if (currentPage.startsWith('/guests/')) return GUEST_PROFILE_HELP;
    return HELP_CONTENT['/'];
  }, [currentPage]);

  return (
    <>
      {/* ── Floating Help Button ── */}
      <button
        onClick={toggleHelpPanel}
        className="fixed bottom-6 left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full border shadow-lg transition-all hover:scale-105"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)',
          color: helpPanelOpen ? 'var(--accent)' : 'var(--text-secondary)',
        }}
        aria-label={helpPanelOpen ? 'Close help' : 'Open help'}
      >
        {helpPanelOpen ? <X size={18} /> : <HelpCircle size={20} />}
      </button>

      {/* ── Panel ── */}
      <div
        className="fixed inset-y-0 left-0 z-[45] w-80 max-sm:w-full border-r shadow-2xl transition-transform duration-300 ease-in-out overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'var(--border-subtle)',
          transform: helpPanelOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 flex items-center justify-between border-b px-5 py-4"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <HelpCircle size={18} style={{ color: 'var(--accent)' }} />
            <h2
              className="text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {pageHelp.title}
            </h2>
          </div>
          <button
            onClick={toggleHelpPanel}
            className="rounded-lg p-1 transition-colors"
            style={{ color: 'var(--text-tertiary)' }}
            aria-label="Close help panel"
          >
            <X size={16} />
          </button>
        </div>

        {/* Description */}
        <div className="px-5 py-4">
          <p
            className="text-xs leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {pageHelp.description}
          </p>
        </div>

        {/* Features */}
        <div className="px-5 pb-3">
          <h3
            className="mb-3 text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Features on this page
          </h3>
          <div className="space-y-3">
            {pageHelp.features.map((feature) => (
              <div
                key={feature.label}
                className="rounded-lg border px-3 py-2.5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {feature.label}
                </p>
                <p
                  className="mt-0.5 text-[11px] leading-relaxed"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div
          className="mx-5 h-px"
          style={{ backgroundColor: 'var(--border-subtle)' }}
        />

        {/* Keyboard Shortcuts */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-2 mb-3">
            <Keyboard size={14} style={{ color: 'var(--text-tertiary)' }} />
            <h3
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Keyboard Shortcuts
            </h3>
          </div>
          <div className="space-y-2">
            {KEYBOARD_SHORTCUTS.map((s) => (
              <div
                key={s.keys}
                className="flex items-center justify-between"
              >
                <span
                  className="text-[11px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {s.action}
                </span>
                <kbd
                  className="flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10px] font-mono"
                  style={{
                    borderColor: 'var(--border)',
                    color: 'var(--text-tertiary)',
                    backgroundColor: 'var(--bg)',
                  }}
                >
                  {s.keys.includes('⌘') && <Command size={10} />}
                  {s.keys.replace('⌘ ', '')}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div
          className="mx-5 h-px"
          style={{ backgroundColor: 'var(--border-subtle)' }}
        />

        {/* Related Pages */}
        <div className="px-5 py-4">
          <h3
            className="mb-3 text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Related Pages
          </h3>
          <div className="space-y-1">
            {pageHelp.relatedPages.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                onClick={toggleHelpPanel}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                    'var(--bg-hover)';
                  (e.currentTarget as HTMLAnchorElement).style.color =
                    'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                    'transparent';
                  (e.currentTarget as HTMLAnchorElement).style.color =
                    'var(--text-secondary)';
                }}
              >
                {page.label}
                <ChevronRight size={14} />
              </Link>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div
          className="mx-5 h-px"
          style={{ backgroundColor: 'var(--border-subtle)' }}
        />

        {/* Restart Tour */}
        <div className="px-5 py-4 pb-8">
          <button
            onClick={() => {
              toggleHelpPanel();
              startTour();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                'var(--bg-hover)';
              (e.currentTarget as HTMLButtonElement).style.color =
                'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                'transparent';
              (e.currentTarget as HTMLButtonElement).style.color =
                'var(--text-secondary)';
            }}
          >
            <RotateCcw size={14} />
            Restart Welcome Tour
          </button>
        </div>
      </div>
    </>
  );
}
