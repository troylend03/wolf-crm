import { type ClassValue, clsx } from "clsx";

// Simple classname merge utility (no twMerge dependency needed with Tailwind v4)
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(d);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatFollowerCount(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return count.toString();
}

export function getLifecycleStageColor(stage: string): string {
  const colors: Record<string, string> = {
    prospect: "bg-zinc-700 text-zinc-300",
    contacted: "bg-blue-900/50 text-blue-400",
    responded: "bg-cyan-900/50 text-cyan-400",
    appeared: "bg-green-900/50 text-green-400",
    retained: "bg-emerald-900/50 text-emerald-400",
    advocate: "bg-purple-900/50 text-purple-400",
    paused: "bg-orange-900/50 text-orange-400",
  };
  return colors[stage] || "bg-zinc-700 text-zinc-300";
}

export function getContentBlockStatusColor(status: string): string {
  const colors: Record<string, string> = {
    needs_guests: "bg-red-900/50 text-red-400",
    partially_filled: "bg-yellow-900/50 text-yellow-400",
    scheduled: "bg-blue-900/50 text-blue-400",
    live: "bg-green-900/50 text-green-400 animate-pulse",
    completed: "bg-zinc-700 text-zinc-300",
    clipping: "bg-purple-900/50 text-purple-400",
    published: "bg-emerald-900/50 text-emerald-400",
  };
  return colors[status] || "bg-zinc-700 text-zinc-300";
}

export function getInviteStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: "bg-zinc-700 text-zinc-300",
    sent: "bg-blue-900/50 text-blue-400",
    delivered: "bg-cyan-900/50 text-cyan-400",
    read: "bg-yellow-900/50 text-yellow-400",
    responded: "bg-purple-900/50 text-purple-400",
    confirmed: "bg-green-900/50 text-green-400",
    declined: "bg-red-900/50 text-red-400",
    no_response: "bg-orange-900/50 text-orange-400",
  };
  return colors[status] || "bg-zinc-700 text-zinc-300";
}

export function getRatingEmoji(rating: string): string {
  const emojis: Record<string, string> = {
    fire: "🔥",
    solid: "👍",
    meh: "😐",
    no_rebook: "🚫",
  };
  return emojis[rating] || "";
}

export function getRatingColor(rating: string): string {
  const colors: Record<string, string> = {
    fire: "text-orange-500",
    solid: "text-green-500",
    meh: "text-zinc-400",
    no_rebook: "text-red-500",
  };
  return colors[rating] || "text-zinc-400";
}

export function daysBetween(date1: Date, date2: Date): number {
  const diffMs = Math.abs(date2.getTime() - date1.getTime());
  return Math.floor(diffMs / 86400000);
}
