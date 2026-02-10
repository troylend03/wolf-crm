'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Users,
  Radio,
  LayoutDashboard,
  Settings,
  CalendarDays,
  Send,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

/* ──────────────────────────────────────────────
   Types
   ────────────────────────────────────────────── */

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guests: { id: string; name: string }[];
  shows: { id: string; name: string }[];
  onAction?: (action: string) => void;
}

interface ResultItem {
  id: string;
  label: string;
  category: 'guests' | 'shows' | 'actions';
  href: string;
  icon: React.ReactNode;
}

/* ──────────────────────────────────────────────
   Static actions
   ────────────────────────────────────────────── */

const STATIC_ACTIONS: ResultItem[] = [
  {
    id: 'action-dashboard',
    label: 'Go to Dashboard',
    category: 'actions',
    href: '/',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: 'action-guests',
    label: 'Go to Guests',
    category: 'actions',
    href: '/guests',
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: 'action-shows',
    label: 'Go to Shows',
    category: 'actions',
    href: '/shows',
    icon: <Radio className="h-4 w-4" />,
  },
  {
    id: 'action-calendar',
    label: 'Go to Calendar',
    category: 'actions',
    href: '/calendar',
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    id: 'action-invites',
    label: 'Go to Invites',
    category: 'actions',
    href: '/invites',
    icon: <Send className="h-4 w-4" />,
  },
  {
    id: 'action-analytics',
    label: 'Go to Analytics',
    category: 'actions',
    href: '/analytics',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    id: 'action-settings',
    label: 'Go to Settings',
    category: 'actions',
    href: '/settings',
    icon: <Settings className="h-4 w-4" />,
  },
];

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function CommandPalette({
  open,
  onOpenChange,
  guests,
  shows,
  onAction,
}: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  /* ── CMD+K / Ctrl+K listener ── */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  /* Focus input when opened */
  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      // Small delay so the dialog is rendered first
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [open]);

  /* ── Build filtered results ── */
  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();

    const guestItems: ResultItem[] = guests.map((g) => ({
      id: `guest-${g.id}`,
      label: g.name,
      category: 'guests' as const,
      href: `/guests/${g.id}`,
      icon: <Users className="h-4 w-4" />,
    }));

    const showItems: ResultItem[] = shows.map((s) => ({
      id: `show-${s.id}`,
      label: s.name,
      category: 'shows' as const,
      href: `/shows/${s.id}`,
      icon: <Radio className="h-4 w-4" />,
    }));

    const all = [...guestItems, ...showItems, ...STATIC_ACTIONS];

    if (!q) return all;

    return all.filter((item) => item.label.toLowerCase().includes(q));
  }, [query, guests, shows]);

  /* Group results by category */
  const groupedResults = useMemo(() => {
    const groups: Record<string, ResultItem[]> = {};
    for (const item of filteredResults) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [filteredResults]);

  /* Flat list for keyboard navigation */
  const flatResults = filteredResults;

  /* Reset active index when results change */
  useEffect(() => {
    setActiveIndex(0);
  }, [filteredResults.length]);

  /* ── Select a result ── */
  const selectItem = useCallback(
    (item: ResultItem) => {
      onOpenChange(false);
      if (onAction) onAction(item.id);
      router.push(item.href);
    },
    [onOpenChange, onAction, router],
  );

  /* ── Keyboard navigation ── */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) =>
            prev < flatResults.length - 1 ? prev + 1 : 0,
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) =>
            prev > 0 ? prev - 1 : flatResults.length - 1,
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (flatResults[activeIndex]) {
            selectItem(flatResults[activeIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onOpenChange(false);
          break;
      }
    },
    [flatResults, activeIndex, selectItem, onOpenChange],
  );

  /* Scroll active item into view */
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const activeEl = container.querySelector(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (!open) return null;

  const CATEGORY_LABELS: Record<string, string> = {
    guests: 'Guests',
    shows: 'Shows',
    actions: 'Actions',
  };

  let flatIndex = -1;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center px-4 pt-[5vh] md:pt-[15vh]"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg) 60%, transparent)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
      onClick={() => onOpenChange(false)}
    >
      {/* Dialog */}
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label="Command palette"
      >
        {/* ── Search input ── */}
        <div
          className="flex items-center gap-3 border-b px-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search
            className="h-[18px] w-[18px] shrink-0"
            style={{ color: 'var(--text-tertiary)' }}
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guests, shows, or actions..."
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:opacity-50"
            style={{
              color: 'var(--text-primary)',
            }}
          />
          <kbd
            className="hidden rounded-md border px-1.5 py-0.5 text-xs sm:block"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-tertiary)',
            }}
          >
            ESC
          </kbd>
        </div>

        {/* ── Results ── */}
        <div
          ref={listRef}
          className="max-h-[50vh] overflow-y-auto overscroll-contain p-2"
          role="listbox"
        >
          {flatResults.length === 0 ? (
            <div
              className="px-3 py-8 text-center text-sm"
              style={{ color: 'var(--text-tertiary)' }}
            >
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            Object.entries(groupedResults).map(([category, items]) => (
              <div key={category} className="mb-2 last:mb-0">
                {/* Category label */}
                <div
                  className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wider"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {CATEGORY_LABELS[category] ?? category}
                </div>

                {/* Items */}
                {items.map((item) => {
                  flatIndex++;
                  const idx = flatIndex;
                  const isActive = idx === activeIndex;

                  return (
                    <button
                      key={item.id}
                      data-index={idx}
                      role="option"
                      aria-selected={isActive}
                      onClick={() => selectItem(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className="flex w-full min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors"
                      style={{
                        color: isActive
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                        backgroundColor: isActive
                          ? 'var(--bg-hover)'
                          : 'transparent',
                      }}
                    >
                      <span
                        className="shrink-0"
                        style={{
                          color: isActive
                            ? 'var(--accent)'
                            : 'var(--text-tertiary)',
                        }}
                      >
                        {item.icon}
                      </span>
                      <span className="flex-1 truncate">{item.label}</span>
                      {isActive && (
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--text-tertiary)' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* ── Footer hint ── */}
        <div
          className="flex items-center gap-4 border-t px-4 py-2.5 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-tertiary)',
          }}
        >
          <span className="flex items-center gap-1">
            <kbd
              className="rounded border px-1 py-0.5 font-mono text-[10px]"
              style={{ borderColor: 'var(--border)' }}
            >
              &uarr;
            </kbd>
            <kbd
              className="rounded border px-1 py-0.5 font-mono text-[10px]"
              style={{ borderColor: 'var(--border)' }}
            >
              &darr;
            </kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd
              className="rounded border px-1 py-0.5 font-mono text-[10px]"
              style={{ borderColor: 'var(--border)' }}
            >
              &crarr;
            </kbd>
            select
          </span>
          <span className="flex items-center gap-1">
            <kbd
              className="rounded border px-1 py-0.5 font-mono text-[10px]"
              style={{ borderColor: 'var(--border)' }}
            >
              esc
            </kbd>
            close
          </span>
        </div>
      </div>
    </div>
  );
}
