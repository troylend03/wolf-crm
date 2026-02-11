'use client';

import { Radio, Video, Mic, Clock, Users, Edit2, Trash2 } from 'lucide-react';
import type { ShowFormat } from '@/types';

export interface ShowCardData {
  id: string;
  name: string;
  color: string;
  format: ShowFormat;
  defaultDayOfWeek: string[] | string | null;
  defaultTime: string | null;
  defaultDurationMinutes: number | null;
  guestSlots: number | null;
  active: boolean | null;
}

interface ShowManagerProps {
  show: ShowCardData;
  onEdit: (show: ShowCardData) => void;
  onToggleActive: (show: ShowCardData) => void;
  onDelete: (show: ShowCardData) => void;
}

const FORMAT_CONFIG: Record<ShowFormat, { label: string; icon: typeof Radio; color: string; bg: string }> = {
  spaces: { label: 'Spaces', icon: Radio, color: 'text-[#0E61FC]', bg: 'bg-[#0E61FC]/10' },
  livestream: { label: 'Livestream', icon: Video, color: 'text-[#22c55e]', bg: 'bg-[#22c55e]/10' },
  recording: { label: 'Recording', icon: Mic, color: 'text-[#a855f7]', bg: 'bg-[#a855f7]/10' },
};

function formatTime12h(time24: string): string {
  const [hours, minutes] = time24.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

export function ShowManager({ show, onEdit, onToggleActive, onDelete }: ShowManagerProps) {
  const formatInfo = FORMAT_CONFIG[show.format];
  const FormatIcon = formatInfo.icon;

  return (
    <div
      className="relative bg-[#111111] border border-[#262626] rounded-lg overflow-hidden transition-colors hover:border-[#333333]"
      style={{ borderLeftWidth: '4px', borderLeftColor: show.color }}
    >
      <div className="p-4">
        {/* Header: Name + Active Toggle */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: show.color }}
            />
            <h3 className="text-sm font-semibold text-white truncate">{show.name}</h3>
          </div>

          {/* Active toggle */}
          <button
            onClick={() => onToggleActive(show)}
            className="shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2 focus:ring-offset-[#111111]"
            style={{ backgroundColor: show.active ? '#0E61FC' : '#333333' }}
            aria-label={show.active ? 'Deactivate show' : 'Activate show'}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform"
              style={{ transform: show.active ? 'translateX(18px)' : 'translateX(3px)' }}
            />
          </button>
        </div>

        {/* Format Badge */}
        <div className="mb-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${formatInfo.bg} ${formatInfo.color}`}>
            <FormatIcon className="h-3 w-3" />
            {formatInfo.label}
          </span>
        </div>

        {/* Details Row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#a1a1aa]">
          {show.defaultDayOfWeek && show.defaultTime && (
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#71717a]" />
              {Array.isArray(show.defaultDayOfWeek) ? show.defaultDayOfWeek.join(' + ') : show.defaultDayOfWeek}{show.defaultTime ? ` at ${formatTime12h(show.defaultTime)}` : ''}
            </span>
          )}
          {show.defaultDurationMinutes && (
            <span className="text-[#71717a]">
              {show.defaultDurationMinutes}min
            </span>
          )}
          {show.guestSlots !== null && (
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#71717a]" />
              {show.guestSlots} guest slot{show.guestSlots !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-[#262626]">
          <button
            onClick={() => onEdit(show)}
            className="flex items-center justify-center h-7 w-7 rounded-md text-[#71717a] hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Edit show"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(show)}
            className="flex items-center justify-center h-7 w-7 rounded-md text-[#71717a] hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors"
            aria-label="Delete show"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <span className="ml-auto text-[10px] uppercase tracking-wider font-medium" style={{ color: show.active ? '#22c55e' : '#71717a' }}>
            {show.active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
    </div>
  );
}
