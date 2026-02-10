interface AvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_MAP = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Deterministic hash to pick a gradient based on the name,
 * so the same person always gets the same color.
 */
function getGradient(name: string): string {
  const gradients = [
    "from-blue-600 to-cyan-500",
    "from-violet-600 to-purple-500",
    "from-rose-600 to-pink-500",
    "from-amber-600 to-orange-500",
    "from-emerald-600 to-teal-500",
    "from-indigo-600 to-blue-500",
    "from-fuchsia-600 to-pink-500",
    "from-sky-600 to-cyan-500",
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

export function Avatar({ src, name, size = "md" }: AvatarProps) {
  const sizeClasses = SIZE_MAP[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClasses} rounded-full object-cover`}
      />
    );
  }

  const gradient = getGradient(name);
  const initials = getInitials(name);

  return (
    <div
      className={`${sizeClasses} flex items-center justify-center rounded-full bg-gradient-to-br ${gradient} font-semibold text-white`}
    >
      {initials}
    </div>
  );
}
