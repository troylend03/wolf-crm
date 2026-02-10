type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface StatusBadgeProps {
  status: string;
  variant?: BadgeVariant;
}

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  // Success (green)
  confirmed: "success",
  completed: "success",
  published: "success",
  active: "success",
  appeared: "success",
  retained: "success",
  advocate: "success",
  // Warning (amber)
  pending: "warning",
  draft: "warning",
  partially_filled: "warning",
  needs_guests: "warning",
  contacted: "warning",
  prospect: "warning",
  // Danger (red)
  declined: "danger",
  no_response: "danger",
  paused: "danger",
  churned: "danger",
  no_rebook: "danger",
  // Info (blue)
  sent: "info",
  delivered: "info",
  read: "info",
  responded: "info",
  scheduled: "info",
  clipping: "info",
};

const VARIANT_STYLES: Record<BadgeVariant, { dot: string; bg: string; text: string }> = {
  default: {
    dot: "bg-[#71717a]",
    bg: "bg-[#71717a]/10",
    text: "text-[#a1a1aa]",
  },
  success: {
    dot: "bg-[#22c55e]",
    bg: "bg-[#22c55e]/10",
    text: "text-[#22c55e]",
  },
  warning: {
    dot: "bg-[#f59e0b]",
    bg: "bg-[#f59e0b]/10",
    text: "text-[#f59e0b]",
  },
  danger: {
    dot: "bg-[#ef4444]",
    bg: "bg-[#ef4444]/10",
    text: "text-[#ef4444]",
  },
  info: {
    dot: "bg-[#0E61FC]",
    bg: "bg-[#0E61FC]/10",
    text: "text-[#0E61FC]",
  },
};

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function StatusBadge({ status, variant }: StatusBadgeProps) {
  const resolvedVariant = variant ?? STATUS_VARIANT_MAP[status.toLowerCase()] ?? "default";
  const styles = VARIANT_STYLES[resolvedVariant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.bg} ${styles.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {formatStatusLabel(status)}
    </span>
  );
}
