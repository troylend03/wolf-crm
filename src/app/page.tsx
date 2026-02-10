import {
  getContentBlocks,
  getInvites,
  getInteractions,
  getGuests,
  getShows,
  getCurrentUser,
} from "@/lib/data";
import { formatRelativeTime, cn } from "@/lib/utils";
import {
  CalendarDays,
  UserCheck,
  Send,
  AlertCircle,
  MessageSquare,
  MessageCircle,
  Users,
  ArrowRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { format, startOfWeek, endOfWeek, addHours } from "date-fns";
import { GuestQuickAdd } from "@/components/guests/guest-quick-add";

const interactionIcons: Record<string, React.ElementType> = {
  invite_sent: Send,
  invite_response: MessageSquare,
  dm: MessageCircle,
  conference_meetup: Users,
  note: ArrowRight,
  follow_up: Clock,
};

const interactionColors: Record<string, string> = {
  invite_sent: "text-blue-400 bg-blue-400/10",
  invite_response: "text-green-400 bg-green-400/10",
  dm: "text-purple-400 bg-purple-400/10",
  conference_meetup: "text-cyan-400 bg-cyan-400/10",
  note: "text-zinc-400 bg-zinc-400/10",
  follow_up: "text-orange-400 bg-orange-400/10",
};

export default function DashboardPage() {
  const currentUser = getCurrentUser();
  const allBlocks = getContentBlocks();
  const allInvites = getInvites();
  const shows = getShows();
  const guests = getGuests();

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  // ── Stat: Upcoming Shows (content blocks this week, not completed/published) ──
  const upcomingBlocks = allBlocks.filter((block) => {
    if (!block.date) return false;
    const d = new Date(block.date + "T00:00:00");
    return (
      d >= weekStart &&
      d <= weekEnd &&
      block.status !== "completed" &&
      block.status !== "published"
    );
  });

  const upcomingBlockIds = new Set(upcomingBlocks.map((b) => b.id));

  // ── Stat: Confirmed Guests for upcoming blocks ──
  const confirmedGuestCount = allInvites.filter(
    (inv) =>
      inv.contentBlockId &&
      upcomingBlockIds.has(inv.contentBlockId) &&
      inv.status === "confirmed"
  ).length;

  // ── Stat: Pending Invites (sent / delivered / read) ──
  const pendingInviteCount = allInvites.filter(
    (inv) =>
      inv.status === "sent" ||
      inv.status === "delivered" ||
      inv.status === "read"
  ).length;

  // ── Stat: Open Slots across upcoming blocks ──
  const openSlotCount = upcomingBlocks.reduce((total, block) => {
    const confirmed = allInvites.filter(
      (inv) => inv.contentBlockId === block.id && inv.status === "confirmed"
    ).length;
    return total + Math.max(0, (block.guestSlotsTotal || 0) - confirmed);
  }, 0);

  // ── Needs Attention: blocks within 48 hours that still have open guest slots ──
  const in48h = addHours(now, 48);
  const needsAttention = allBlocks
    .filter((block) => {
      if (!block.timeStart) return false;
      const t = new Date(block.timeStart);
      if (t < now || t > in48h) return false;
      if (block.status === "completed" || block.status === "published")
        return false;
      const confirmed = allInvites.filter(
        (inv) => inv.contentBlockId === block.id && inv.status === "confirmed"
      ).length;
      return confirmed < (block.guestSlotsTotal || 0);
    })
    .sort(
      (a, b) =>
        new Date(a.timeStart!).getTime() - new Date(b.timeStart!).getTime()
    );

  // ── Lookups ──
  const showMap = new Map(shows.map((s) => [s.id, s]));
  const guestMap = new Map(guests.map((g) => [g.id, g]));

  // ── Recent Activity: last 20 interactions ──
  const allInteractions = getInteractions();
  const recentActivity = [...allInteractions]
    .sort((a, b) => {
      const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bt - at;
    })
    .slice(0, 20);

  const firstName = currentUser?.name?.split(" ")[0] || "Troy";

  const stats = [
    {
      label: "Upcoming Shows",
      value: upcomingBlocks.length,
      icon: CalendarDays,
      iconColor: "text-blue-400",
    },
    {
      label: "Confirmed Guests",
      value: confirmedGuestCount,
      icon: UserCheck,
      iconColor: "text-green-400",
    },
    {
      label: "Pending Invites",
      value: pendingInviteCount,
      icon: Send,
      iconColor: "text-yellow-400",
    },
    {
      label: "Open Slots",
      value: openSlotCount,
      icon: AlertCircle,
      iconColor: "text-red-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-zinc-400">Welcome back, {firstName}</p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-lg border border-[#262626] bg-[#111111] p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {stat.value}
                  </p>
                </div>
                <Icon className={cn("h-5 w-5", stat.iconColor)} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Two-Column: Needs Attention + Recent Activity ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ── Needs Attention ── */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
            Needs Attention
            {needsAttention.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500/20 px-1.5 text-xs font-medium text-red-400">
                {needsAttention.length}
              </span>
            )}
          </h2>

          {needsAttention.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-800 px-6 py-16">
              <CheckCircle2
                className="mb-4 h-12 w-12 text-green-500/40"
                strokeWidth={1.5}
              />
              <h3 className="mb-1 text-lg font-semibold text-white">
                All caught up!
              </h3>
              <p className="max-w-sm text-center text-sm text-zinc-400">
                No upcoming shows need attention right now. All guest slots are
                filled for the next 48 hours.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {needsAttention.map((block) => {
                const show = block.showId
                  ? showMap.get(block.showId)
                  : null;
                const confirmed = allInvites.filter(
                  (inv) =>
                    inv.contentBlockId === block.id &&
                    inv.status === "confirmed"
                ).length;
                const total = block.guestSlotsTotal || 0;
                const blockTime = new Date(block.timeStart!);

                return (
                  <div
                    key={block.id}
                    className="rounded-lg border border-[#262626] bg-[#111111] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        {/* Show color dot */}
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: show?.color || "#6b7280",
                          }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {block.title || "Untitled"}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {format(blockTime, "EEE, MMM d 'at' h:mm a")}
                          </p>
                          <p className="mt-1 text-xs">
                            <span
                              className={cn(
                                "font-medium",
                                confirmed === 0
                                  ? "text-red-400"
                                  : "text-yellow-400"
                              )}
                            >
                              {confirmed}
                            </span>
                            <span className="text-zinc-500">
                              {" "}
                              / {total} guests confirmed
                            </span>
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/invites"
                        className="shrink-0 rounded-md bg-wolf-blue/10 px-3 py-1.5 text-xs font-medium text-wolf-blue transition-colors hover:bg-wolf-blue/20"
                      >
                        Find Guests
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Recent Activity ── */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-white">
            Recent Activity
          </h2>

          {recentActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-800 px-6 py-16">
              <Clock
                className="mb-4 h-12 w-12 text-zinc-600"
                strokeWidth={1.5}
              />
              <h3 className="mb-1 text-lg font-semibold text-white">
                No recent activity
              </h3>
              <p className="max-w-sm text-center text-sm text-zinc-400">
                Interactions will appear here as they happen.
              </p>
            </div>
          ) : (
            <div className="max-h-[480px] overflow-y-auto rounded-lg border border-[#262626] bg-[#111111]">
              {recentActivity.map((interaction) => {
                const type = interaction.type || "note";
                const Icon = interactionIcons[type] || ArrowRight;
                const colors =
                  interactionColors[type] || "text-zinc-400 bg-zinc-400/10";
                const guest = interaction.guestId
                  ? guestMap.get(interaction.guestId)
                  : null;

                return (
                  <div
                    key={interaction.id}
                    className="flex items-start gap-3 border-b border-[#262626] px-4 py-3 last:border-b-0"
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        colors
                      )}
                    >
                      <Icon size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-zinc-300">
                        {guest && (
                          <span className="font-medium text-white">
                            {guest.name || guest.xHandle}{" "}
                          </span>
                        )}
                        {interaction.content || "Activity recorded"}
                      </p>
                      {interaction.createdAt && (
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {formatRelativeTime(interaction.createdAt)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Add Guest Floating Button ── */}
      <GuestQuickAdd />
    </div>
  );
}
