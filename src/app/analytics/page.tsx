import {
  getGuests,
  getContentBlocks,
  getInvites,
  getAppearances,
  getUsers,
  getShows,
} from "@/lib/data";
import { AnalyticsClient } from "@/components/analytics/analytics-client";

export default function AnalyticsPage() {
  const guests = getGuests();
  const contentBlocks = getContentBlocks();
  const invites = getInvites();
  const appearances = getAppearances();
  const users = getUsers();
  const shows = getShows();

  // ── Stat cards ────────────────────────────────────────────

  const totalGuests = guests.length;

  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const newThisMonth = guests.filter(
    (g) => g.createdAt && g.createdAt >= thisMonthStart
  ).length;

  const thisMonthAppearances = appearances.filter(
    (a) => a.createdAt && a.createdAt >= thisMonthStart
  ).length;

  // Avg fill rate: across completed blocks, what % of guest slots were filled?
  const completedBlocks = contentBlocks.filter(
    (b) => b.status === "completed"
  );
  let avgFillRate = 0;
  if (completedBlocks.length > 0) {
    const totalSlots = completedBlocks.reduce(
      (sum, b) => sum + (b.guestSlotsTotal || 0),
      0
    );
    const filledSlots = completedBlocks.reduce((sum, b) => {
      const blockAppearances = appearances.filter(
        (a) => a.contentBlockId === b.id
      ).length;
      return sum + Math.min(blockAppearances, b.guestSlotsTotal || 0);
    }, 0);
    avgFillRate = totalSlots > 0 ? (filledSlots / totalSlots) * 100 : 0;
  }

  // Avg response rate: average of all guest response rates (where > 0)
  const guestsWithRate = guests.filter(
    (g) => g.responseRate && g.responseRate > 0
  );
  const avgResponseRate =
    guestsWithRate.length > 0
      ? (guestsWithRate.reduce((sum, g) => sum + (g.responseRate || 0), 0) /
          guestsWithRate.length) *
        100
      : 0;

  // ── Lifecycle funnel ──────────────────────────────────────

  const stages = [
    "prospect",
    "contacted",
    "responded",
    "appeared",
    "retained",
    "advocate",
  ];
  const lifecycleFunnel = stages.map((stage) => ({
    stage,
    count: guests.filter((g) => g.lifecycleStage === stage).length,
  }));

  // ── Creator scorecards ────────────────────────────────────

  const creatorUsers = users.filter(
    (u) => u.role === "creator" || u.role === "admin"
  );

  const creatorScorecards = creatorUsers.map((user) => {
    const userInvites = invites.filter(
      (i) => i.invitedByUserId === user.id
    );
    const invitesSent = userInvites.length;

    // Response rate = invites that got a response (confirmed | declined | responded) / total sent
    const sentInvites = userInvites.filter(
      (i) =>
        i.status === "sent" ||
        i.status === "delivered" ||
        i.status === "read" ||
        i.status === "responded" ||
        i.status === "confirmed" ||
        i.status === "declined" ||
        i.status === "no_response"
    );
    const respondedInvites = userInvites.filter(
      (i) =>
        i.status === "responded" ||
        i.status === "confirmed" ||
        i.status === "declined"
    );
    const responseRate =
      sentInvites.length > 0
        ? (respondedInvites.length / sentInvites.length) * 100
        : 0;

    // Fill rate: for content blocks this user hosted, what % of slots filled?
    const userHostedBlocks = completedBlocks.filter(
      (b) => b.hostIds?.includes(user.id)
    );
    let fillRate = 0;
    if (userHostedBlocks.length > 0) {
      const slots = userHostedBlocks.reduce(
        (s, b) => s + (b.guestSlotsTotal || 0),
        0
      );
      const filled = userHostedBlocks.reduce((s, b) => {
        const count = appearances.filter(
          (a) => a.contentBlockId === b.id
        ).length;
        return s + Math.min(count, b.guestSlotsTotal || 0);
      }, 0);
      fillRate = slots > 0 ? (filled / slots) * 100 : 0;
    }

    // Avg guest quality: average quality score of guests this user's invites brought
    const confirmedGuestIds = userInvites
      .filter((i) => i.status === "confirmed")
      .map((i) => i.guestId);
    const confirmedGuests = guests.filter((g) =>
      confirmedGuestIds.includes(g.id)
    );
    const avgGuestQuality =
      confirmedGuests.length > 0
        ? confirmedGuests.reduce(
            (sum, g) => sum + (g.qualityScore || 5),
            0
          ) / confirmedGuests.length
        : 0;

    return {
      id: user.id,
      name: user.name || "Unknown",
      invitesSent,
      responseRate: Math.round(responseRate * 10) / 10,
      fillRate: Math.round(fillRate * 10) / 10,
      avgGuestQuality: Math.round(avgGuestQuality * 10) / 10,
    };
  });

  // ── Top guests ────────────────────────────────────────────

  const topByAppearances = [...guests]
    .sort((a, b) => (b.totalAppearances || 0) - (a.totalAppearances || 0))
    .slice(0, 10)
    .map((g) => ({
      id: g.id,
      name: g.name || "Unknown",
      handle: g.xHandle || "",
      avatar: g.profileImageUrl,
      value: g.totalAppearances || 0,
    }));

  const topByQuality = [...guests]
    .filter((g) => (g.totalAppearances || 0) >= 3)
    .sort((a, b) => (b.qualityScore || 0) - (a.qualityScore || 0))
    .slice(0, 10)
    .map((g) => ({
      id: g.id,
      name: g.name || "Unknown",
      handle: g.xHandle || "",
      avatar: g.profileImageUrl,
      value: g.qualityScore || 0,
      appearances: g.totalAppearances || 0,
    }));

  const stats = {
    totalGuests,
    newThisMonth,
    appearancesThisMonth: thisMonthAppearances,
    avgFillRate: Math.round(avgFillRate * 10) / 10,
    avgResponseRate: Math.round(avgResponseRate * 10) / 10,
    lifecycleFunnel,
    creatorScorecards,
    topByAppearances,
    topByQuality,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Analytics</h1>
        <p className="mt-1 text-sm text-text-muted">
          Performance metrics across guests, shows, and creators.
        </p>
      </div>

      <AnalyticsClient stats={stats} />
    </div>
  );
}
