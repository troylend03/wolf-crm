"use client";

import { useState, useMemo, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui-components/react/dialog";
import {
  Edit,
  Pause,
  Play,
  ExternalLink,
  Send,
  ChevronLeft,
  X,
  Calendar,
  Star,
  Users as UsersIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatFollowerCount,
  formatRelativeTime,
  formatDate,
  getRatingEmoji,
  getInviteStatusColor,
} from "@/lib/utils";
import { Avatar } from "@/components/shared/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { TagInput } from "@/components/shared/tag-input";
import { ActivityFeed } from "./activity-feed";
import { editGuest, pauseGuest } from "@/app/actions";
import type {
  Guest,
  Appearance,
  Invite,
  Interaction,
  ContentBlock,
  Show,
  User,
} from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GuestProfileClientProps {
  guest: Guest;
  appearances: Appearance[];
  invites: Invite[];
  interactions: Interaction[];
  contentBlocks: ContentBlock[];
  shows: Show[];
  users: User[];
}

type TabKey = "overview" | "history" | "appearances" | "invites";

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "history", label: "History" },
  { key: "appearances", label: "Appearances" },
  { key: "invites", label: "Invites" },
];

const CATEGORY_SUGGESTIONS = [
  "trading",
  "bitcoin",
  "ethereum",
  "defi",
  "nft",
  "macro",
  "regulation",
  "ai",
  "gaming",
  "infrastructure",
];

const CONTENT_TYPES = ["spaces", "livestream", "recording"];
const DAYS_OF_WEEK = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const FREQUENCY_OPTIONS = ["weekly", "biweekly", "monthly", "quarterly", "on_demand"];

function formatLabel(s: string): string {
  return s
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function qualityColor(score: number): string {
  if (score > 7) return "text-green-400";
  if (score >= 5) return "text-yellow-400";
  return "text-red-400";
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GuestProfileClient({
  guest,
  appearances,
  invites,
  interactions,
  contentBlocks,
  shows,
  users,
}: GuestProfileClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Tab state
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: guest.name || "",
    xHandle: guest.xHandle || "",
    email: guest.email || "",
    phone: guest.phone || "",
    bio: guest.bio || "",
    categoryTags: guest.categoryTags || [],
    contentTypeFit: guest.contentTypeFit || [],
    availabilityDays: guest.availabilityDays || [],
    frequency: guest.frequency || "on_demand",
    notes: guest.notes || "",
  });

  // Pause dialog
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseDuration, setPauseDuration] = useState(30);
  const [pauseReason, setPauseReason] = useState("");

  // Lookup maps
  const showMap = useMemo(() => {
    const map = new Map<string, Show>();
    shows.forEach((s) => map.set(s.id, s));
    return map;
  }, [shows]);

  const blockMap = useMemo(() => {
    const map = new Map<string, ContentBlock>();
    contentBlocks.forEach((b) => map.set(b.id, b));
    return map;
  }, [contentBlocks]);

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleSaveEdit = useCallback(() => {
    startTransition(async () => {
      await editGuest(guest.id, {
        name: editForm.name || undefined,
        xHandle: editForm.xHandle || undefined,
        email: editForm.email || undefined,
        phone: editForm.phone || undefined,
        bio: editForm.bio || undefined,
        categoryTags:
          editForm.categoryTags.length > 0 ? editForm.categoryTags : undefined,
        contentTypeFit:
          editForm.contentTypeFit.length > 0
            ? editForm.contentTypeFit
            : undefined,
        availabilityDays:
          editForm.availabilityDays.length > 0
            ? editForm.availabilityDays
            : undefined,
        frequency: editForm.frequency || undefined,
        notes: editForm.notes || undefined,
      });
      setEditOpen(false);
    });
  }, [guest.id, editForm, startTransition]);

  const handlePause = useCallback(() => {
    startTransition(async () => {
      await pauseGuest(guest.id, pauseDuration, pauseReason);
      setPauseOpen(false);
      setPauseReason("");
    });
  }, [guest.id, pauseDuration, pauseReason, startTransition]);

  const handleUnpause = useCallback(() => {
    startTransition(async () => {
      await editGuest(guest.id, {
        lifecycleStage: "retained",
        pauseUntil: null,
        pauseReason: null,
      });
    });
  }, [guest.id, startTransition]);

  // Resolve content block / show name
  function resolveShowName(contentBlockId: string | null): string {
    if (!contentBlockId) return "Unknown";
    const block = blockMap.get(contentBlockId);
    if (!block) return "Unknown";
    if (block.showId) {
      const show = showMap.get(block.showId);
      if (show) return show.name || "Unnamed Show";
    }
    return block.title || "Unnamed Block";
  }

  function resolveShowColor(contentBlockId: string | null): string {
    if (!contentBlockId) return "#0E61FC";
    const block = blockMap.get(contentBlockId);
    if (!block || !block.showId) return "#0E61FC";
    const show = showMap.get(block.showId);
    return show?.color || "#0E61FC";
  }

  function resolveBlockTitle(contentBlockId: string | null): string {
    if (!contentBlockId) return "Unknown";
    const block = blockMap.get(contentBlockId);
    return block?.title || "Unnamed Block";
  }

  const isPaused = guest.lifecycleStage === "paused";

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6">
      {/* Back link */}
      <button
        onClick={() => router.push("/guests")}
        className="inline-flex items-center gap-1.5 text-sm text-text-muted transition-colors hover:text-text-primary w-fit"
      >
        <ChevronLeft size={16} />
        Back to Guests
      </button>

      {/* ─── Header Section ──────────────────────────────────────────────── */}
      <div className="rounded-xl border border-border-subtle bg-bg-card p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          {/* Left: Avatar + Info */}
          <div className="flex items-start gap-5">
            {/* Large avatar */}
            <div className="shrink-0">
              {guest.profileImageUrl ? (
                <img
                  src={guest.profileImageUrl}
                  alt={guest.name || "Guest"}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#0E61FC]/20 text-2xl font-bold text-[#0E61FC]">
                  {(guest.name || "?")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-bold text-text-primary">
                {guest.name || "Unnamed Guest"}
              </h1>

              <div className="flex items-center gap-3 flex-wrap">
                {guest.xHandle && (
                  <a
                    href={`https://x.com/${guest.xHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[#0E61FC] hover:underline"
                  >
                    @{guest.xHandle}
                    <ExternalLink size={12} />
                  </a>
                )}
                {guest.followerCount != null && guest.followerCount > 0 && (
                  <span className="text-sm text-text-muted">
                    {formatFollowerCount(guest.followerCount)} followers
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-center gap-3">
                <StatusBadge
                  status={guest.lifecycleStage || "prospect"}
                  variant="lifecycle"
                />
                <span
                  className={cn(
                    "text-lg font-bold tabular-nums",
                    qualityColor(guest.qualityScore ?? 5)
                  )}
                >
                  {(guest.qualityScore ?? 5).toFixed(1)}
                </span>
                <span className="text-xs text-text-muted">quality</span>
              </div>
            </div>
          </div>

          {/* Right: Quick actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => router.push("/invites")}
              className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover"
            >
              <Send size={14} />
              Send Invite
            </button>
            <button
              onClick={() => {
                setEditForm({
                  name: guest.name || "",
                  xHandle: guest.xHandle || "",
                  email: guest.email || "",
                  phone: guest.phone || "",
                  bio: guest.bio || "",
                  categoryTags: guest.categoryTags || [],
                  contentTypeFit: guest.contentTypeFit || [],
                  availabilityDays: guest.availabilityDays || [],
                  frequency: guest.frequency || "on_demand",
                  notes: guest.notes || "",
                });
                setEditOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
            >
              <Edit size={14} />
              Edit
            </button>
            {isPaused ? (
              <button
                onClick={handleUnpause}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg border border-green-800 bg-green-950/30 px-4 py-2 text-sm font-medium text-green-400 transition-colors hover:bg-green-950/50 disabled:opacity-50"
              >
                <Play size={14} />
                Unpause
              </button>
            ) : (
              <button
                onClick={() => setPauseOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-orange-800 bg-orange-950/30 px-4 py-2 text-sm font-medium text-orange-400 transition-colors hover:bg-orange-950/50"
              >
                <Pause size={14} />
                Pause
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Tabs ────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-border-subtle">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "relative px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === tab.key
                ? "text-[#0E61FC]"
                : "text-text-muted hover:text-text-primary"
            )}
          >
            {tab.label}
            {tab.key === "appearances" && appearances.length > 0 && (
              <span className="ml-1.5 text-xs text-text-muted">
                ({appearances.length})
              </span>
            )}
            {tab.key === "invites" && invites.length > 0 && (
              <span className="ml-1.5 text-xs text-text-muted">
                ({invites.length})
              </span>
            )}
            {activeTab === tab.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0E61FC] rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* ─── Tab Content ─────────────────────────────────────────────────── */}

      {/* Overview tab */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Info card */}
          <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
                Profile
              </h3>
              <button
                onClick={() => {
                  setEditForm({
                    name: guest.name || "",
                    xHandle: guest.xHandle || "",
                    email: guest.email || "",
                    phone: guest.phone || "",
                    bio: guest.bio || "",
                    categoryTags: guest.categoryTags || [],
                    contentTypeFit: guest.contentTypeFit || [],
                    availabilityDays: guest.availabilityDays || [],
                    frequency: guest.frequency || "on_demand",
                    notes: guest.notes || "",
                  });
                  setEditOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-[#0E61FC] transition-colors"
              >
                <Edit size={12} />
                Edit
              </button>
            </div>

            <div className="space-y-4">
              {/* Bio */}
              {guest.bio && (
                <div>
                  <label className="block text-xs text-text-muted mb-1">Bio</label>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {guest.bio}
                  </p>
                </div>
              )}

              {/* Category tags */}
              <div>
                <label className="block text-xs text-text-muted mb-1.5">
                  Categories
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(guest.categoryTags || []).length > 0 ? (
                    (guest.categoryTags || []).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex rounded-full bg-[#0E61FC]/10 px-2.5 py-0.5 text-xs font-medium text-[#0E61FC]"
                      >
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">None set</span>
                  )}
                </div>
              </div>

              {/* Content type fit */}
              <div>
                <label className="block text-xs text-text-muted mb-1.5">
                  Content Type Fit
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(guest.contentTypeFit || []).length > 0 ? (
                    (guest.contentTypeFit || []).map((ct) => (
                      <span
                        key={ct}
                        className="inline-flex rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300"
                      >
                        {formatLabel(ct)}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">None set</span>
                  )}
                </div>
              </div>

              {/* Availability days */}
              <div>
                <label className="block text-xs text-text-muted mb-1">
                  Availability
                </label>
                <p className="text-sm text-text-secondary">
                  {(guest.availabilityDays || []).length > 0
                    ? (guest.availabilityDays || [])
                        .map((d) => formatLabel(d))
                        .join(", ")
                    : "Not specified"}
                </p>
              </div>

              {/* Frequency */}
              <div>
                <label className="block text-xs text-text-muted mb-1">
                  Frequency
                </label>
                <p className="text-sm text-text-secondary">
                  {guest.frequency ? formatLabel(guest.frequency) : "Not specified"}
                </p>
              </div>

              {/* Source */}
              <div>
                <label className="block text-xs text-text-muted mb-1">
                  Source
                </label>
                <p className="text-sm text-text-secondary">
                  {guest.source ? formatLabel(guest.source) : "Unknown"}
                </p>
              </div>

              {/* Notes */}
              {guest.notes && (
                <div>
                  <label className="block text-xs text-text-muted mb-1">
                    Notes
                  </label>
                  <p className="text-sm text-text-secondary whitespace-pre-wrap">
                    {guest.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stats card */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <UsersIcon size={14} className="text-text-muted" />
                  <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
                    Appearances
                  </span>
                </div>
                <p className="text-2xl font-bold text-text-primary tabular-nums">
                  {guest.totalAppearances ?? 0}
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Star size={14} className="text-text-muted" />
                  <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
                    Quality Score
                  </span>
                </div>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    qualityColor(guest.qualityScore ?? 5)
                  )}
                >
                  {(guest.qualityScore ?? 5).toFixed(1)}
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={14} className="text-text-muted" />
                  <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
                    Last Appearance
                  </span>
                </div>
                <p className="text-sm font-semibold text-text-primary">
                  {guest.lastAppearanceDate
                    ? formatRelativeTime(guest.lastAppearanceDate)
                    : "Never"}
                </p>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Send size={14} className="text-text-muted" />
                  <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
                    Response Rate
                  </span>
                </div>
                <p className="text-2xl font-bold text-text-primary tabular-nums">
                  {((guest.responseRate ?? 0) * 100).toFixed(0)}%
                </p>
              </div>
            </div>

            {/* Contact info */}
            <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
                Contact
              </h3>
              <div className="space-y-2">
                {guest.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-text-muted w-16 shrink-0">Email</span>
                    <span className="text-text-secondary">{guest.email}</span>
                  </div>
                )}
                {guest.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-text-muted w-16 shrink-0">Phone</span>
                    <span className="text-text-secondary">{guest.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-text-muted w-16 shrink-0">DMs</span>
                  <span
                    className={cn(
                      "text-sm",
                      guest.dmsOpen ? "text-green-400" : "text-red-400"
                    )}
                  >
                    {guest.dmsOpen ? "Open" : "Closed"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History tab */}
      {activeTab === "history" && (
        <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
          <ActivityFeed
            interactions={interactions}
            invites={invites}
            appearances={appearances}
            users={users}
            contentBlocks={contentBlocks}
            shows={shows}
            maxItems={30}
          />
        </div>
      )}

      {/* Appearances tab */}
      {activeTab === "appearances" && (
        <div className="rounded-xl border border-border-subtle overflow-hidden">
          {appearances.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-bg-card">
              <UsersIcon className="mb-3 h-10 w-10 text-zinc-600" />
              <p className="text-sm text-text-muted">No appearances yet</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-bg-elevated">
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Date
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Show
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Rating
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Tags
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {appearances
                  .sort(
                    (a, b) =>
                      new Date(b.createdAt || 0).getTime() -
                      new Date(a.createdAt || 0).getTime()
                  )
                  .map((app) => (
                    <tr
                      key={app.id}
                      className="bg-bg-card transition-colors hover:bg-bg-elevated"
                    >
                      <td className="p-3 text-text-secondary whitespace-nowrap">
                        {app.createdAt ? formatDate(app.createdAt) : "\u2014"}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: resolveShowColor(
                                app.contentBlockId
                              ),
                            }}
                          />
                          <span className="text-text-primary">
                            {resolveShowName(app.contentBlockId)}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-lg">
                        {app.quickRating
                          ? getRatingEmoji(app.quickRating)
                          : "\u2014"}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {(app.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-text-muted max-w-[200px] truncate">
                        {app.notes || "\u2014"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Invites tab */}
      {activeTab === "invites" && (
        <div className="rounded-xl border border-border-subtle overflow-hidden">
          {invites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-bg-card">
              <Send className="mb-3 h-10 w-10 text-zinc-600" />
              <p className="text-sm text-text-muted">No invites sent yet</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-bg-elevated">
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Date Sent
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Show / Block
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Channel
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Status
                  </th>
                  <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Response
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {invites
                  .sort(
                    (a, b) =>
                      new Date(b.sentAt || b.createdAt || 0).getTime() -
                      new Date(a.sentAt || a.createdAt || 0).getTime()
                  )
                  .map((inv) => (
                    <tr
                      key={inv.id}
                      className="bg-bg-card transition-colors hover:bg-bg-elevated"
                    >
                      <td className="p-3 text-text-secondary whitespace-nowrap">
                        {inv.sentAt
                          ? formatDate(inv.sentAt)
                          : inv.createdAt
                          ? formatDate(inv.createdAt)
                          : "\u2014"}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: resolveShowColor(
                                inv.contentBlockId
                              ),
                            }}
                          />
                          <span className="text-text-primary">
                            {resolveShowName(inv.contentBlockId)}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-text-secondary">
                        {inv.channel
                          ? formatLabel(inv.channel)
                          : "\u2014"}
                      </td>
                      <td className="p-3">
                        <StatusBadge
                          status={inv.status || "draft"}
                          variant="invite"
                        />
                      </td>
                      <td className="p-3 text-text-muted max-w-[200px] truncate">
                        {inv.declineReason || inv.notes || "\u2014"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ─── Edit Guest Dialog ───────────────────────────────────────────── */}
      <Dialog.Root open={editOpen} onOpenChange={setEditOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border-subtle bg-bg-card shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4 sticky top-0 bg-bg-card z-10">
              <Dialog.Title className="text-lg font-semibold text-text-primary">
                Edit Guest
              </Dialog.Title>
              <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary">
                <X size={18} />
              </Dialog.Close>
            </div>

            <div className="space-y-4 px-6 py-5">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                />
              </div>

              {/* X Handle */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  X Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">
                    @
                  </span>
                  <input
                    type="text"
                    value={editForm.xHandle}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, xHandle: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-bg-elevated py-2 pl-8 pr-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                  />
                </div>
              </div>

              {/* Email + Phone row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Bio
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, bio: e.target.value }))
                  }
                  rows={3}
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30 resize-none"
                />
              </div>

              {/* Category tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Category Tags
                </label>
                <TagInput
                  tags={editForm.categoryTags}
                  onChange={(tags) =>
                    setEditForm((f) => ({ ...f, categoryTags: tags }))
                  }
                  placeholder="Add tags..."
                  suggestions={CATEGORY_SUGGESTIONS}
                />
              </div>

              {/* Content type fit */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Content Type Fit
                </label>
                <div className="flex flex-wrap gap-2">
                  {CONTENT_TYPES.map((ct) => (
                    <label
                      key={ct}
                      className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                    >
                      <input
                        type="checkbox"
                        checked={editForm.contentTypeFit.includes(ct)}
                        onChange={() => {
                          setEditForm((f) => ({
                            ...f,
                            contentTypeFit: f.contentTypeFit.includes(ct)
                              ? f.contentTypeFit.filter((v) => v !== ct)
                              : [...f.contentTypeFit, ct],
                          }));
                        }}
                        className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                      />
                      {formatLabel(ct)}
                    </label>
                  ))}
                </div>
              </div>

              {/* Availability days */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Availability Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => (
                    <label
                      key={day}
                      className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                    >
                      <input
                        type="checkbox"
                        checked={editForm.availabilityDays.includes(day)}
                        onChange={() => {
                          setEditForm((f) => ({
                            ...f,
                            availabilityDays: f.availabilityDays.includes(day)
                              ? f.availabilityDays.filter((d) => d !== day)
                              : [...f.availabilityDays, day],
                          }));
                        }}
                        className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                      />
                      {formatLabel(day)}
                    </label>
                  ))}
                </div>
              </div>

              {/* Frequency */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Frequency
                </label>
                <select
                  value={editForm.frequency}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, frequency: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none focus:border-[#0E61FC]"
                >
                  {FREQUENCY_OPTIONS.map((freq) => (
                    <option key={freq} value={freq}>
                      {formatLabel(freq)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Notes
                </label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  rows={3}
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border-subtle px-6 py-4 sticky bottom-0 bg-bg-card">
              <Dialog.Close className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary">
                Cancel
              </Dialog.Close>
              <button
                onClick={handleSaveEdit}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      {/* ─── Pause Guest Dialog ──────────────────────────────────────────── */}
      <Dialog.Root open={pauseOpen} onOpenChange={setPauseOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border-subtle bg-bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
              <Dialog.Title className="text-lg font-semibold text-text-primary">
                Pause Guest
              </Dialog.Title>
              <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary">
                <X size={18} />
              </Dialog.Close>
            </div>

            <div className="space-y-4 px-6 py-5">
              <p className="text-sm text-text-secondary">
                Pausing <span className="font-semibold text-text-primary">{guest.name}</span> will
                prevent them from being suggested for invites during the pause period.
              </p>

              {/* Duration */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Duration
                </label>
                <select
                  value={pauseDuration}
                  onChange={(e) => setPauseDuration(parseInt(e.target.value))}
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none focus:border-[#0E61FC]"
                >
                  <option value={30}>30 days</option>
                  <option value={60}>60 days</option>
                  <option value={90}>90 days</option>
                </select>
              </div>

              {/* Reason */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Reason
                </label>
                <textarea
                  value={pauseReason}
                  onChange={(e) => setPauseReason(e.target.value)}
                  rows={3}
                  placeholder="Why are you pausing this guest?"
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border-subtle px-6 py-4">
              <Dialog.Close className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary">
                Cancel
              </Dialog.Close>
              <button
                onClick={handlePause}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Pause size={14} />
                {isPending ? "Pausing..." : "Pause Guest"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
