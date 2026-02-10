'use client';

import { useState } from 'react';
import { addDays, format, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentBlockCard } from './content-block-card';
import type { ContentBlockCardData } from './content-block-card';

interface WeekViewProps {
  weekStart: Date;
  contentBlocks: ContentBlockCardData[];
  onBlockClick: (blockId: string) => void;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WeekView({ weekStart, contentBlocks, onBlockClick }: WeekViewProps) {
  const [mobileDay, setMobileDay] = useState(0);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  function getBlocksForDay(day: Date) {
    return contentBlocks
      .filter((block) => isSameDay(block.date, day))
      .sort((a, b) => {
        // Sort by time string
        const timeA = a.timeStart.replace(/(\d+):(\d+)\s*(AM|PM)/i, (_, h, m, p) => {
          let hour = parseInt(h);
          if (p.toUpperCase() === 'PM' && hour !== 12) hour += 12;
          if (p.toUpperCase() === 'AM' && hour === 12) hour = 0;
          return `${hour.toString().padStart(2, '0')}:${m}`;
        });
        const timeB = b.timeStart.replace(/(\d+):(\d+)\s*(AM|PM)/i, (_, h, m, p) => {
          let hour = parseInt(h);
          if (p.toUpperCase() === 'PM' && hour !== 12) hour += 12;
          if (p.toUpperCase() === 'AM' && hour === 12) hour = 0;
          return `${hour.toString().padStart(2, '0')}:${m}`;
        });
        return timeA.localeCompare(timeB);
      });
  }

  return (
    <>
      {/* Desktop Week View */}
      <div className="hidden md:grid md:grid-cols-7 gap-2">
        {days.map((day, i) => {
          const dayBlocks = getBlocksForDay(day);
          const today = isToday(day);

          return (
            <div key={i} className="min-h-[200px]">
              {/* Column Header */}
              <div
                className={`text-center py-2 mb-2 rounded-lg ${
                  today
                    ? 'bg-[#0E61FC]/10 border border-[#0E61FC]/30'
                    : 'bg-[var(--bg-secondary)] border border-[var(--border-subtle)]'
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    today ? 'text-[#0E61FC]' : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  {DAY_NAMES[i]}
                </p>
                <p
                  className={`text-lg font-semibold ${
                    today ? 'text-[#0E61FC]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {format(day, 'd')}
                </p>
              </div>

              {/* Blocks */}
              <div className="space-y-2">
                {dayBlocks.length > 0 ? (
                  dayBlocks.map((block) => (
                    <ContentBlockCard
                      key={block.id}
                      block={block}
                      onClick={onBlockClick}
                    />
                  ))
                ) : (
                  <p className="text-center text-[11px] text-[var(--text-tertiary)]/50 py-4">
                    No shows
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Single-Day View */}
      <div className="md:hidden">
        {/* Day Selector */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setMobileDay((d) => Math.max(0, d - 1))}
            disabled={mobileDay === 0}
            className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex gap-1">
            {days.map((day, i) => {
              const today = isToday(day);
              const selected = i === mobileDay;
              return (
                <button
                  key={i}
                  onClick={() => setMobileDay(i)}
                  className={`flex flex-col items-center px-2.5 py-1.5 rounded-lg transition-colors ${
                    selected
                      ? today
                        ? 'bg-[#0E61FC] text-white'
                        : 'bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border)]'
                      : today
                        ? 'text-[#0E61FC]'
                        : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  <span className="text-[10px] font-medium">{DAY_NAMES[i]}</span>
                  <span className="text-sm font-semibold">{format(day, 'd')}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setMobileDay((d) => Math.min(6, d + 1))}
            disabled={mobileDay === 6}
            className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Day Content */}
        <div className="space-y-3">
          {(() => {
            const dayBlocks = getBlocksForDay(days[mobileDay]);
            return dayBlocks.length > 0 ? (
              dayBlocks.map((block) => (
                <ContentBlockCard
                  key={block.id}
                  block={block}
                  onClick={onBlockClick}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-sm text-[var(--text-tertiary)]">No shows scheduled</p>
                <p className="text-xs text-[var(--text-tertiary)]/60 mt-1">
                  {format(days[mobileDay], 'EEEE, MMMM d')}
                </p>
              </div>
            );
          })()}
        </div>
      </div>
    </>
  );
}
