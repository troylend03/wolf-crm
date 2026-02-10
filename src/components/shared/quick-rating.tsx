"use client";

export type QuickRating = "fire" | "solid" | "meh" | "no_rebook";

interface QuickRatingProps {
  value?: QuickRating;
  onChange: (rating: QuickRating) => void;
  size?: "sm" | "md";
}

interface RatingOption {
  key: QuickRating;
  emoji: string;
  label: string;
  selectedBg: string;
}

const RATING_OPTIONS: RatingOption[] = [
  { key: "fire", emoji: "\uD83D\uDD25", label: "Fire", selectedBg: "bg-[#f97316]/20 ring-1 ring-[#f97316]/50" },
  { key: "solid", emoji: "\uD83D\uDC4D", label: "Solid", selectedBg: "bg-[#22c55e]/20 ring-1 ring-[#22c55e]/50" },
  { key: "meh", emoji: "\uD83D\uDE10", label: "Meh", selectedBg: "bg-[#71717a]/20 ring-1 ring-[#71717a]/50" },
  { key: "no_rebook", emoji: "\uD83D\uDEAB", label: "No Rebook", selectedBg: "bg-[#ef4444]/20 ring-1 ring-[#ef4444]/50" },
];

export function QuickRatingInput({ value, onChange, size = "md" }: QuickRatingProps) {
  const sizeClasses = size === "sm" ? "h-9 w-9 text-base" : "h-11 w-11 text-xl";

  return (
    <div className="flex items-center gap-2">
      {RATING_OPTIONS.map((option) => {
        const isSelected = value === option.key;
        return (
          <button
            key={option.key}
            type="button"
            onClick={() => onChange(option.key)}
            title={option.label}
            className={`flex items-center justify-center rounded-lg transition-all ${sizeClasses} ${
              isSelected
                ? option.selectedBg
                : "bg-[var(--bg-hover)] hover:bg-[var(--border-subtle)]"
            } focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-1 focus:ring-offset-[var(--bg)]`}
          >
            {option.emoji}
          </button>
        );
      })}
    </div>
  );
}
