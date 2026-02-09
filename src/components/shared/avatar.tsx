import { clsx } from 'clsx';
import Image from 'next/image';

type Size = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: Size;
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const sizePixels: Record<Size, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

// Deterministic color from name — gives each person a consistent hue
const avatarColors = [
  'bg-blue-700',
  'bg-emerald-700',
  'bg-purple-700',
  'bg-orange-700',
  'bg-cyan-700',
  'bg-pink-700',
  'bg-yellow-700',
  'bg-red-700',
  'bg-indigo-700',
  'bg-teal-700',
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const dim = sizePixels[size];

  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={dim}
        height={dim}
        className={clsx(
          'shrink-0 rounded-full object-cover',
          sizeClasses[size],
        )}
      />
    );
  }

  const colorIndex = hashName(name) % avatarColors.length;

  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        sizeClasses[size],
        avatarColors[colorIndex],
      )}
      title={name}
    >
      {getInitials(name)}
    </span>
  );
}
