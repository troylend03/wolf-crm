import { clsx } from 'clsx';

type Variant = 'lifecycle' | 'content' | 'invite';

interface StatusBadgeProps {
  status: string;
  variant: Variant;
}

const lifecycleColors: Record<string, string> = {
  prospect:  'bg-zinc-800 text-zinc-300',
  contacted: 'bg-blue-950 text-blue-400',
  responded: 'bg-cyan-950 text-cyan-400',
  appeared:  'bg-green-950 text-green-400',
  retained:  'bg-emerald-950 text-emerald-400',
  advocate:  'bg-purple-950 text-purple-400',
  paused:    'bg-orange-950 text-orange-400',
};

const contentColors: Record<string, string> = {
  needs_guests:    'bg-red-950 text-red-400',
  partially_filled:'bg-yellow-950 text-yellow-400',
  scheduled:       'bg-blue-950 text-blue-400',
  live:            'bg-green-950 text-green-400',
  completed:       'bg-zinc-800 text-zinc-300',
  clipping:        'bg-purple-950 text-purple-400',
  published:       'bg-emerald-950 text-emerald-400',
};

const inviteColors: Record<string, string> = {
  draft:       'bg-zinc-800 text-zinc-300',
  sent:        'bg-blue-950 text-blue-400',
  delivered:   'bg-cyan-950 text-cyan-400',
  read:        'bg-yellow-950 text-yellow-400',
  responded:   'bg-purple-950 text-purple-400',
  confirmed:   'bg-green-950 text-green-400',
  declined:    'bg-red-950 text-red-400',
  no_response: 'bg-orange-950 text-orange-400',
};

const variantMap: Record<Variant, Record<string, string>> = {
  lifecycle: lifecycleColors,
  content:   contentColors,
  invite:    inviteColors,
};

function formatStatus(status: string): string {
  return status
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function StatusBadge({ status, variant }: StatusBadgeProps) {
  const colorMap = variantMap[variant];
  const colors = colorMap[status] ?? 'bg-zinc-800 text-zinc-400';
  const isLive = variant === 'content' && status === 'live';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        colors,
      )}
    >
      {isLive && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
        </span>
      )}
      {formatStatus(status)}
    </span>
  );
}
