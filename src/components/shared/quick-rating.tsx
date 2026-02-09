'use client';

import { clsx } from 'clsx';

type Rating = 'fire' | 'solid' | 'meh' | 'no_rebook';
type Size = 'sm' | 'md' | 'lg';

interface QuickRatingProps {
  value: string | null;
  onChange: (rating: string) => void;
  size?: Size;
}

const ratings: { key: Rating; emoji: string; label: string }[] = [
  { key: 'fire',      emoji: '\uD83D\uDD25', label: 'Fire' },
  { key: 'solid',     emoji: '\uD83D\uDC4D', label: 'Solid' },
  { key: 'meh',       emoji: '\uD83D\uDE10', label: 'Meh' },
  { key: 'no_rebook', emoji: '\uD83D\uDEAB', label: 'No rebook' },
];

const selectedColors: Record<Rating, string> = {
  fire:      'bg-orange-900/60 ring-orange-500/50',
  solid:     'bg-green-900/60 ring-green-500/50',
  meh:       'bg-zinc-700/60 ring-zinc-500/50',
  no_rebook: 'bg-red-900/60 ring-red-500/50',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 w-8 text-base',
  md: 'h-10 w-10 text-lg',
  lg: 'h-12 w-12 text-xl',
};

export function QuickRating({ value, onChange, size = 'md' }: QuickRatingProps) {
  return (
    <div className="inline-flex items-center gap-1">
      {ratings.map(({ key, emoji, label }) => {
        const isSelected = value === key;
        return (
          <button
            key={key}
            type="button"
            title={label}
            onClick={() => onChange(key)}
            className={clsx(
              'flex items-center justify-center rounded-lg transition-all',
              sizeClasses[size],
              isSelected
                ? clsx('ring-2', selectedColors[key])
                : 'hover:bg-zinc-800',
            )}
          >
            <span className={clsx('transition-transform', isSelected && 'scale-110')}>
              {emoji}
            </span>
          </button>
        );
      })}
    </div>
  );
}
