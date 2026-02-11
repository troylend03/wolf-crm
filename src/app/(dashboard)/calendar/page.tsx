'use client';

import { useState, useMemo } from 'react';
import {
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  format,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
} from 'date-fns';
import { Plus, ChevronLeft, ChevronRight, CalendarDays, LayoutGrid, Sun, X } from 'lucide-react';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { WeekView } from '@/components/calendar/week-view';
import { ContentBlockDialog } from '@/components/calendar/content-block-dialog';
import type { ContentBlockCardData } from '@/components/calendar/content-block-card';
import { ContentBlockCard } from '@/components/calendar/content-block-card';
import type { ContentBlockStatus, ShowFormat, ContentBlockGuest } from '@/types';

// ─── Show Definitions ────────────────────────────────────────────────────────

interface ShowDef {
  name: string;
  color: string;
  format: ShowFormat;
  dayOfWeek: number; // 0 = Mon, 1 = Tue, ... 6 = Sun
  timeStart: string;
  timeEnd: string;
  hosts: string[];
  totalSlots: number;
}

const SHOWS: ShowDef[] = [
  {
    name: 'Wolf Financial Daily Space',
    color: '#0E61FC',
    format: 'spaces',
    dayOfWeek: 0, // Monday
    timeStart: '11:00 AM',
    timeEnd: '12:30 PM',
    hosts: ['Evan', 'Troy'],
    totalSlots: 3,
  },
  {
    name: 'Wolf Financial Daily Space',
    color: '#0E61FC',
    format: 'spaces',
    dayOfWeek: 2, // Wednesday
    timeStart: '11:00 AM',
    timeEnd: '12:30 PM',
    hosts: ['Evan', 'Troy'],
    totalSlots: 3,
  },
  {
    name: 'Wolf Financial Daily Space',
    color: '#0E61FC',
    format: 'spaces',
    dayOfWeek: 4, // Friday
    timeStart: '11:00 AM',
    timeEnd: '12:30 PM',
    hosts: ['Evan', 'Troy'],
    totalSlots: 3,
  },
  {
    name: 'Wolf Bitcoin Weekly',
    color: '#f59e0b',
    format: 'spaces',
    dayOfWeek: 1, // Tuesday
    timeStart: '2:00 PM',
    timeEnd: '3:30 PM',
    hosts: ['Chelsea', 'Gav'],
    totalSlots: 2,
  },
  {
    name: 'Wolf Trading Live',
    color: '#22c55e',
    format: 'livestream',
    dayOfWeek: 3, // Thursday
    timeStart: '12:00 PM',
    timeEnd: '1:30 PM',
    hosts: ['Evan', 'Ava'],
    totalSlots: 2,
  },
  {
    name: 'Wolf Interviews',
    color: '#a855f7',
    format: 'recording',
    dayOfWeek: 2, // Wednesday
    timeStart: '3:00 PM',
    timeEnd: '4:00 PM',
    hosts: ['Troy'],
    totalSlots: 1,
  },
  {
    name: 'Wolf After Hours',
    color: '#ef4444',
    format: 'spaces',
    dayOfWeek: 4, // Friday
    timeStart: '8:00 PM',
    timeEnd: '9:30 PM',
    hosts: ['Evan', 'Chelsea'],
    totalSlots: 3,
  },
];

// ─── Guest Pool ──────────────────────────────────────────────────────────────

const GUEST_POOL: { name: string; xHandle: string | null }[] = [
  { name: 'Dan Niles', xHandle: 'danniles' },
  { name: 'Raoul Pal', xHandle: 'RaoulGMI' },
  { name: 'Scott Melker', xHandle: 'scottmelker' },
  { name: 'Crypto Kaleo', xHandle: 'CryptoKaleo' },
  { name: 'Peter Schiff', xHandle: 'PeterSchiff' },
  { name: 'Jim Cramer', xHandle: 'jimcramer' },
  { name: 'Credible Crypto', xHandle: 'CredibleCrypto' },
  { name: 'Pentoshi', xHandle: 'Pentosh1' },
  { name: 'Hsaka', xHandle: 'HsakaTrades' },
  { name: 'Altcoin Sherpa', xHandle: 'AltcoinSherpa' },
  { name: 'Cobie', xHandle: 'coaborode' },
  { name: 'ZachXBT', xHandle: 'zachxbt' },
  { name: 'DegenSpartan', xHandle: 'DegenSpartan' },
  { name: 'GCR', xHandle: null },
  { name: 'Ansem', xHandle: 'blaborode' },
];

// ─── Generate Demo Content Blocks ────────────────────────────────────────────

function generateDemoBlocks(): ContentBlockCardData[] {
  const now = new Date();
  const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const prevWeekStart = subWeeks(currentWeekStart, 1);
  const nextWeekStart = addWeeks(currentWeekStart, 1);

  const blocks: ContentBlockCardData[] = [];
  let idCounter = 1;

  function pickGuests(count: number, offset: number): ContentBlockGuest[] {
    const guests: ContentBlockGuest[] = [];
    for (let i = 0; i < count; i++) {
      const poolGuest = GUEST_POOL[(offset + i) % GUEST_POOL.length];
      guests.push({
        id: `guest-${offset}-${i}`,
        name: poolGuest.name,
        xHandle: poolGuest.xHandle,
      });
    }
    return guests;
  }

  function addBlocksForWeek(
    weekStart: Date,
    statusFn: (showIdx: number) => { status: ContentBlockStatus; guestCount: number }
  ) {
    SHOWS.forEach((show, showIdx) => {
      const blockDate = addDays(weekStart, show.dayOfWeek);
      const { status, guestCount } = statusFn(showIdx);

      blocks.push({
        id: `block-${idCounter++}`,
        showName: show.name,
        showColor: show.color,
        format: show.format,
        date: blockDate,
        timeStart: show.timeStart,
        timeEnd: show.timeEnd,
        hostNames: show.hosts,
        confirmedGuests: pickGuests(guestCount, idCounter),
        totalSlots: show.totalSlots,
        status,
      });
    });
  }

  // Past week: all completed with full guests
  addBlocksForWeek(prevWeekStart, (idx) => ({
    status: 'completed',
    guestCount: SHOWS[idx].totalSlots,
  }));

  // Current week: mix of statuses
  addBlocksForWeek(currentWeekStart, (idx) => {
    const show = SHOWS[idx];
    const dayDate = addDays(currentWeekStart, show.dayOfWeek);

    // If the day already passed, mark completed
    if (dayDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      return { status: 'completed', guestCount: show.totalSlots };
    }

    // Today or upcoming
    const statuses: Array<{ status: ContentBlockStatus; guestCount: number }> = [
      { status: 'scheduled', guestCount: show.totalSlots },
      { status: 'partially_filled', guestCount: Math.max(1, show.totalSlots - 1) },
      { status: 'needs_guests', guestCount: 0 },
      { status: 'scheduled', guestCount: show.totalSlots },
      { status: 'partially_filled', guestCount: 1 },
      { status: 'needs_guests', guestCount: 0 },
      { status: 'scheduled', guestCount: show.totalSlots },
    ];
    return statuses[idx % statuses.length];
  });

  // Next week: mostly needs_guests with a couple partially filled
  addBlocksForWeek(nextWeekStart, (idx) => {
    if (idx === 0 || idx === 3) {
      return { status: 'partially_filled', guestCount: 1 };
    }
    return { status: 'needs_guests', guestCount: 0 };
  });

  return blocks;
}

// ─── Month View Component ────────────────────────────────────────────────────

function MonthView({
  currentDate,
  contentBlocks,
  onBlockClick,
}: {
  currentDate: Date;
  contentBlocks: ContentBlockCardData[];
  onBlockClick: (blockId: string) => void;
}) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });

  const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <div className="min-w-[640px]">
        {/* Header */}
        <div className="grid grid-cols-7 gap-px mb-1">
          {DAY_NAMES.map((name) => (
            <div
              key={name}
              className="text-center py-2 text-xs font-medium text-[var(--text-tertiary)]"
            >
              {name}
            </div>
          ))}
        </div>

        {/* Weeks */}
        <div className="space-y-px">
          {weeks.map((weekStart, weekIdx) => {
            const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
            return (
              <div key={weekIdx} className="grid grid-cols-7 gap-px">
                {days.map((day, dayIdx) => {
                  const inMonth = day.getMonth() === currentDate.getMonth();
                  const today = isToday(day);
                  const dayBlocks = contentBlocks.filter((b) => isSameDay(b.date, day));

                  return (
                    <div
                      key={dayIdx}
                      className={`min-h-[100px] p-1.5 rounded-lg border ${
                        today
                          ? 'bg-[#0E61FC]/5 border-[#0E61FC]/20'
                          : inMonth
                            ? 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]'
                            : 'bg-[var(--bg)] border-[var(--bg-hover)]'
                      }`}
                    >
                      <p
                        className={`text-xs mb-1 ${
                          today
                            ? 'text-[#0E61FC] font-semibold'
                            : inMonth
                              ? 'text-[var(--text-secondary)]'
                              : 'text-[var(--text-tertiary)]/40'
                        }`}
                      >
                        {format(day, 'd')}
                      </p>
                      <div className="space-y-0.5">
                        {dayBlocks.slice(0, 3).map((block) => (
                          <button
                            key={block.id}
                            onClick={() => onBlockClick(block.id)}
                            className="w-full text-left rounded px-1 py-0.5 text-[10px] font-medium truncate transition-colors hover:brightness-125 cursor-pointer"
                            style={{
                              backgroundColor: `${block.showColor}20`,
                              color: block.showColor,
                            }}
                          >
                            {block.showName.replace('Wolf ', '').replace(' Space', '')}
                          </button>
                        ))}
                        {dayBlocks.length > 3 && (
                          <p className="text-[10px] text-[var(--text-tertiary)] px-1">
                            +{dayBlocks.length - 3} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── DST Warning Helper ─────────────────────────────────────────────────────

function getNextDstChange(): { date: Date; label: string; daysUntil: number } | null {
  const now = new Date();
  const year = now.getFullYear();
  // Spring forward: second Sunday of March
  const marchFirst = new Date(year, 2, 1);
  const springForward = new Date(year, 2, 8 + ((7 - marchFirst.getDay()) % 7));
  // Fall back: first Sunday of November
  const novFirst = new Date(year, 10, 1);
  const fallBack = new Date(year, 10, 1 + ((7 - novFirst.getDay()) % 7));

  const candidates = [
    { date: springForward, label: 'US clocks spring forward' },
    { date: fallBack, label: 'US clocks fall back' },
  ];
  for (const c of candidates) {
    const daysUntil = Math.ceil((c.date.getTime() - now.getTime()) / 86400000);
    if (daysUntil > 0 && daysUntil <= 14) return { ...c, daysUntil };
  }
  return null;
}

// ─── Calendar Page ───────────────────────────────────────────────────────────

export default function CalendarPage() {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showNewBlockDialog, setShowNewBlockDialog] = useState(false);
  const [dstBannerVisible, setDstBannerVisible] = useState(true);

  const dstChange = getNextDstChange();

  const contentBlocks = useMemo(() => generateDemoBlocks(), []);

  const selectedBlock = contentBlocks.find((b) => b.id === selectedBlockId) || null;

  // Navigation
  const goToThisWeek = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const goPrevWeek = () => setCurrentWeekStart((d) => subWeeks(d, 1));
  const goNextWeek = () => setCurrentWeekStart((d) => addWeeks(d, 1));
  const goPrevMonth = () => setCurrentMonth((d) => subMonths(d, 1));
  const goNextMonth = () => setCurrentMonth((d) => addMonths(d, 1));
  const goToThisMonth = () => setCurrentMonth(new Date());

  const weekEndDate = addDays(currentWeekStart, 6);
  const weekRangeText =
    currentWeekStart.getMonth() === weekEndDate.getMonth()
      ? `${format(currentWeekStart, 'MMM d')} - ${format(weekEndDate, 'd, yyyy')}`
      : `${format(currentWeekStart, 'MMM d')} - ${format(weekEndDate, 'MMM d, yyyy')}`;

  const handleBlockClick = (blockId: string) => {
    setSelectedBlockId(blockId);
  };

  const handleCloseDialog = () => {
    setSelectedBlockId(null);
  };

  return (
    <div className="space-y-6">
      {/* DST Warning Banner */}
      {dstChange && dstBannerVisible && (
        <div
          className="flex items-center gap-3 rounded-lg px-4 py-3"
          style={{
            backgroundColor: '#f59e0b15',
            border: '1px solid #f59e0b30',
          }}
        >
          <Sun className="w-5 h-5 shrink-0" style={{ color: '#f59e0b' }} />
          <p className="flex-1 text-sm font-medium" style={{ color: '#f59e0b' }}>
            DST Alert: {dstChange.label} in {dstChange.daysUntil} day{dstChange.daysUntil !== 1 ? 's' : ''} ({format(dstChange.date, 'MMMM d')}). Check international guest schedules!
          </p>
          <button
            onClick={() => setDstBannerVisible(false)}
            className="shrink-0 rounded-md p-1 transition-colors hover:bg-[#f59e0b]/20"
            style={{ color: '#f59e0b' }}
            aria-label="Dismiss DST alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Content Calendar</h1>
          <div className="flex items-center gap-1.5 mt-1">
            <p className="text-sm text-[var(--text-tertiary)]">
              Schedule and manage your content blocks
            </p>
            <InfoTooltip text="Each card is one show episode. Color = show type. Guest count = filled/total slots." />
          </div>
        </div>

        <button
          onClick={() => setShowNewBlockDialog(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2 focus:ring-offset-[var(--bg)] w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Content Block
        </button>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg p-3">
        {/* View Mode Toggle */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg bg-[var(--bg)] border border-[var(--border-subtle)] p-0.5">
            <button
              onClick={() => setViewMode('week')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                viewMode === 'week'
                  ? 'bg-[var(--bg-hover)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Week
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                viewMode === 'month'
                  ? 'bg-[var(--bg-hover)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Month
            </button>
          </div>
          <InfoTooltip text="Week view shows detailed time slots. Month view shows the big picture." />
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={viewMode === 'week' ? goPrevWeek : goPrevMonth}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-colors"
            aria-label={viewMode === 'week' ? 'Previous week' : 'Previous month'}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={viewMode === 'week' ? goToThisWeek : goToThisMonth}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-[#0E61FC] hover:bg-[#0E61FC]/10 transition-colors"
          >
            {viewMode === 'week' ? 'This Week' : 'This Month'}
          </button>

          <span className="text-sm text-[var(--text-secondary)] min-w-[180px] text-center font-medium">
            {viewMode === 'week' ? weekRangeText : format(currentMonth, 'MMMM yyyy')}
          </span>
          <InfoTooltip text="Green = scheduled. Yellow = needs guests. Blue = in progress. Gray = completed." />

          <button
            onClick={viewMode === 'week' ? goNextWeek : goNextMonth}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-colors"
            aria-label={viewMode === 'week' ? 'Next week' : 'Next month'}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Content */}
      {viewMode === 'week' ? (
        <WeekView
          weekStart={currentWeekStart}
          contentBlocks={contentBlocks}
          onBlockClick={handleBlockClick}
        />
      ) : (
        <MonthView
          currentDate={currentMonth}
          contentBlocks={contentBlocks}
          onBlockClick={handleBlockClick}
        />
      )}

      {/* Detail Dialog */}
      <ContentBlockDialog
        block={selectedBlock}
        open={selectedBlockId !== null}
        onClose={handleCloseDialog}
      />

      {/* New Block Dialog (placeholder) */}
      <ContentBlockDialog
        block={null}
        open={showNewBlockDialog}
        onClose={() => setShowNewBlockDialog(false)}
      />
    </div>
  );
}
