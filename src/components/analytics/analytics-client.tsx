"use client";

import {
  BarChart3,
  Users,
  TrendingUp,
  Percent,
  Star,
  Award,
} from "lucide-react";
import { Avatar } from "@/components/shared/avatar";

// ─── Types ──────────────────────────────────────────────────────────────────

interface FunnelStage {
  stage: string;
  count: number;
}

interface CreatorScorecard {
  id: string;
  name: string;
  invitesSent: number;
  responseRate: number;
  fillRate: number;
  avgGuestQuality: number;
}

interface TopGuest {
  id: string;
  name: string;
  handle: string;
  avatar: string | null;
  value: number;
}

interface TopQualityGuest extends TopGuest {
  appearances: number;
}

interface AnalyticsStats {
  totalGuests: number;
  newThisMonth: number;
  appearancesThisMonth: number;
  avgFillRate: number;
  avgResponseRate: number;
  lifecycleFunnel: FunnelStage[];
  creatorScorecards: CreatorScorecard[];
  topByAppearances: TopGuest[];
  topByQuality: TopQualityGuest[];
}

// ─── Funnel bar colors per stage ────────────────────────────────────────────

const stageColors: Record<string, string> = {
  prospect: "bg-zinc-500",
  contacted: "bg-blue-500",
  responded: "bg-cyan-500",
  appeared: "bg-green-500",
  retained: "bg-emerald-500",
  advocate: "bg-purple-500",
};

const stageLabels: Record<string, string> = {
  prospect: "Prospect",
  contacted: "Contacted",
  responded: "Responded",
  appeared: "Appeared",
  retained: "Retained",
  advocate: "Advocate",
};

// ─── Component ──────────────────────────────────────────────────────────────

export function AnalyticsClient({ stats }: { stats: AnalyticsStats }) {
  const maxFunnelCount = Math.max(...stats.lifecycleFunnel.map((s) => s.count), 1);

  // Find best performers for highlighting
  const bestInvites = Math.max(
    ...stats.creatorScorecards.map((c) => c.invitesSent)
  );
  const bestResponse = Math.max(
    ...stats.creatorScorecards.map((c) => c.responseRate)
  );
  const bestFill = Math.max(
    ...stats.creatorScorecards.map((c) => c.fillRate)
  );
  const bestQuality = Math.max(
    ...stats.creatorScorecards.map((c) => c.avgGuestQuality)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* ── Stat Cards Row ──────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          icon={<Users size={20} />}
          label="Total Guests"
          value={stats.totalGuests.toString()}
        />
        <StatCard
          icon={<TrendingUp size={20} />}
          label="New This Month"
          value={stats.newThisMonth.toString()}
        />
        <StatCard
          icon={<BarChart3 size={20} />}
          label="Appearances This Month"
          value={stats.appearancesThisMonth.toString()}
        />
        <StatCard
          icon={<Percent size={20} />}
          label="Avg Fill Rate"
          value={`${stats.avgFillRate}%`}
        />
        <StatCard
          icon={<Star size={20} />}
          label="Avg Response Rate"
          value={`${stats.avgResponseRate}%`}
        />
      </div>

      {/* ── Guest Lifecycle Funnel ──────────────────────────── */}
      <div className="rounded-xl border border-[#262626] bg-[#111111] p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Guest Lifecycle Funnel
        </h2>
        <div className="space-y-3">
          {stats.lifecycleFunnel.map((stage) => {
            const widthPct = Math.max(
              (stage.count / maxFunnelCount) * 100,
              stage.count > 0 ? 8 : 2
            );
            return (
              <div key={stage.stage} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-right text-sm text-text-secondary capitalize">
                  {stageLabels[stage.stage] || stage.stage}
                </span>
                <div className="relative flex-1 h-8">
                  <div
                    className={`h-full rounded-md ${stageColors[stage.stage] || "bg-zinc-600"} flex items-center transition-all duration-500`}
                    style={{ width: `${widthPct}%`, minWidth: "2rem" }}
                  >
                    <span className="px-2 text-sm font-medium text-white">
                      {stage.count}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Creator Scorecards ──────────────────────────────── */}
      <div className="rounded-xl border border-[#262626] bg-[#111111] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <Award size={20} className="text-[#0E61FC]" />
          Creator Scorecards
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#262626] text-left text-text-muted">
                <th className="pb-3 pr-4 font-medium">Creator</th>
                <th className="pb-3 pr-4 font-medium text-right">
                  Invites Sent
                </th>
                <th className="pb-3 pr-4 font-medium text-right">
                  Response Rate
                </th>
                <th className="pb-3 pr-4 font-medium text-right">
                  Fill Rate
                </th>
                <th className="pb-3 font-medium text-right">
                  Avg Guest Quality
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.creatorScorecards.map((creator) => (
                <tr
                  key={creator.id}
                  className="border-b border-[#262626]/50 last:border-0"
                >
                  <td className="py-3 pr-4 font-medium text-white">
                    {creator.name}
                  </td>
                  <td
                    className={`py-3 pr-4 text-right ${
                      creator.invitesSent === bestInvites && bestInvites > 0
                        ? "text-[#0E61FC] font-semibold"
                        : "text-text-secondary"
                    }`}
                  >
                    {creator.invitesSent}
                  </td>
                  <td
                    className={`py-3 pr-4 text-right ${
                      creator.responseRate === bestResponse && bestResponse > 0
                        ? "text-[#0E61FC] font-semibold"
                        : "text-text-secondary"
                    }`}
                  >
                    {creator.responseRate}%
                  </td>
                  <td
                    className={`py-3 pr-4 text-right ${
                      creator.fillRate === bestFill && bestFill > 0
                        ? "text-[#0E61FC] font-semibold"
                        : "text-text-secondary"
                    }`}
                  >
                    {creator.fillRate}%
                  </td>
                  <td
                    className={`py-3 text-right ${
                      creator.avgGuestQuality === bestQuality &&
                      bestQuality > 0
                        ? "text-[#0E61FC] font-semibold"
                        : "text-text-secondary"
                    }`}
                  >
                    {creator.avgGuestQuality > 0
                      ? creator.avgGuestQuality.toFixed(1)
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Top Guests ──────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most Appearances */}
        <div className="rounded-xl border border-[#262626] bg-[#111111] p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Most Appearances
          </h2>
          <div className="space-y-2">
            {stats.topByAppearances.map((guest, idx) => (
              <div
                key={guest.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-[#1a1a1a] transition-colors"
              >
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-text-muted">
                  {idx + 1}
                </span>
                <Avatar
                  src={guest.avatar}
                  name={guest.name}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {guest.name}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {guest.handle}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-[#0E61FC]/10 px-2.5 py-1 text-sm font-semibold text-[#0E61FC]">
                  {guest.value}
                </span>
              </div>
            ))}
            {stats.topByAppearances.length === 0 && (
              <p className="py-4 text-center text-sm text-text-muted">
                No appearance data yet
              </p>
            )}
          </div>
        </div>

        {/* Highest Quality */}
        <div className="rounded-xl border border-[#262626] bg-[#111111] p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Highest Quality
          </h2>
          <p className="mb-3 text-xs text-text-muted">
            Min 3 appearances required
          </p>
          <div className="space-y-2">
            {stats.topByQuality.map((guest, idx) => (
              <div
                key={guest.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-[#1a1a1a] transition-colors"
              >
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-text-muted">
                  {idx + 1}
                </span>
                <Avatar
                  src={guest.avatar}
                  name={guest.name}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {guest.name}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {guest.handle} &middot; {guest.appearances} appearances
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-emerald-500/10 px-2.5 py-1 text-sm font-semibold text-emerald-400">
                  {guest.value.toFixed(1)}
                </span>
              </div>
            ))}
            {stats.topByQuality.length === 0 && (
              <p className="py-4 text-center text-sm text-text-muted">
                No guests with 3+ appearances yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Stat Card ──────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#262626] bg-[#111111] p-4">
      <div className="mb-2 flex items-center gap-2 text-text-muted">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider">
          {label}
        </span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
