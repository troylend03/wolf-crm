"use client";

import { useState, useMemo, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Plus,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Users,
  Star,
  X,
} from "lucide-react";
import { Dialog } from "@base-ui-components/react/dialog";
import { cn } from "@/lib/utils";
import {
  formatFollowerCount,
  formatRelativeTime,
  getLifecycleStageColor,
} from "@/lib/utils";
import { Avatar } from "@/components/shared/avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { TagInput } from "@/components/shared/tag-input";
import { addGuest } from "@/app/actions";
import type { Guest, Show } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 20;

const LIFECYCLE_STAGES = [
  "prospect",
  "contacted",
  "responded",
  "appeared",
  "retained",
  "advocate",
  "paused",
] as const;

const CATEGORY_OPTIONS = [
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
] as const;

const SOURCE_OPTIONS = [
  "dm",
  "conference",
  "drippy",
  "referral",
  "qr_code",
] as const;

const CONTENT_TYPE_OPTIONS = [
  "spaces",
  "livestream",
  "recording",
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

interface GuestsClientProps {
  guests: Guest[];
  shows: Show[];
}

interface Filters {
  lifecycleStage: string[];
  categoryTag: string[];
  source: string[];
  contentTypeFit: string[];
  qualityMin: string;
  qualityMax: string;
}

type SortKey =
  | "name"
  | "followerCount"
  | "lifecycleStage"
  | "qualityScore"
  | "lastAppearanceDate"
  | "totalAppearances";

type SortDirection = "asc" | "desc";

// ─── Helper ───────────────────────────────────────────────────────────────────

function formatLabel(s: string): string {
  return s
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GuestsClient({ guests, shows }: GuestsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Search & filter state
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    lifecycleStage: [],
    categoryTag: [],
    source: [],
    contentTypeFit: [],
    qualityMin: "",
    qualityMax: "",
  });
  const [reinviteMode, setReinviteMode] = useState(false);

  // Sort state
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Add Guest dialog
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: "",
    xHandle: "",
    email: "",
    bio: "",
    categoryTags: [] as string[],
    source: "dm",
  });

  // ─── Filtering ──────────────────────────────────────────────────────────────

  const filteredGuests = useMemo(() => {
    let result = [...guests];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (g) =>
          g.name?.toLowerCase().includes(q) ||
          g.xHandle?.toLowerCase().includes(q) ||
          g.email?.toLowerCase().includes(q)
      );
    }

    // Reinvite mode: retained/advocate, last appearance > 30d, quality > 7
    if (reinviteMode) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      result = result.filter((g) => {
        const stageMatch =
          g.lifecycleStage === "retained" || g.lifecycleStage === "advocate";
        const qualityMatch = (g.qualityScore ?? 0) > 7;
        const recencyMatch =
          !g.lastAppearanceDate ||
          new Date(g.lastAppearanceDate) < thirtyDaysAgo;
        return stageMatch && qualityMatch && recencyMatch;
      });
    }

    // Lifecycle stage
    if (filters.lifecycleStage.length > 0) {
      result = result.filter((g) =>
        filters.lifecycleStage.includes(g.lifecycleStage || "prospect")
      );
    }

    // Category tags
    if (filters.categoryTag.length > 0) {
      result = result.filter((g) =>
        filters.categoryTag.some((tag) =>
          (g.categoryTags || []).includes(tag)
        )
      );
    }

    // Source
    if (filters.source.length > 0) {
      result = result.filter((g) =>
        filters.source.includes(g.source || "")
      );
    }

    // Content type fit
    if (filters.contentTypeFit.length > 0) {
      result = result.filter((g) =>
        filters.contentTypeFit.some((ct) =>
          (g.contentTypeFit || []).includes(ct)
        )
      );
    }

    // Quality score range
    if (filters.qualityMin) {
      const min = parseFloat(filters.qualityMin);
      if (!isNaN(min)) result = result.filter((g) => (g.qualityScore ?? 0) >= min);
    }
    if (filters.qualityMax) {
      const max = parseFloat(filters.qualityMax);
      if (!isNaN(max)) result = result.filter((g) => (g.qualityScore ?? 0) <= max);
    }

    return result;
  }, [guests, search, filters, reinviteMode]);

  // ─── Sorting ────────────────────────────────────────────────────────────────

  const sortedGuests = useMemo(() => {
    const sorted = [...filteredGuests];
    sorted.sort((a, b) => {
      let aVal: string | number | Date | null = null;
      let bVal: string | number | Date | null = null;

      switch (sortKey) {
        case "name":
          aVal = a.name?.toLowerCase() || "";
          bVal = b.name?.toLowerCase() || "";
          break;
        case "followerCount":
          aVal = a.followerCount ?? 0;
          bVal = b.followerCount ?? 0;
          break;
        case "lifecycleStage":
          aVal = a.lifecycleStage || "";
          bVal = b.lifecycleStage || "";
          break;
        case "qualityScore":
          aVal = a.qualityScore ?? 0;
          bVal = b.qualityScore ?? 0;
          break;
        case "lastAppearanceDate":
          aVal = a.lastAppearanceDate
            ? new Date(a.lastAppearanceDate).getTime()
            : 0;
          bVal = b.lastAppearanceDate
            ? new Date(b.lastAppearanceDate).getTime()
            : 0;
          break;
        case "totalAppearances":
          aVal = a.totalAppearances ?? 0;
          bVal = b.totalAppearances ?? 0;
          break;
      }

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let cmp = 0;
      if (typeof aVal === "string" && typeof bVal === "string") {
        cmp = aVal.localeCompare(bVal);
      } else if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      }

      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [filteredGuests, sortKey, sortDir]);

  // ─── Pagination ─────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(sortedGuests.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedGuests = sortedGuests.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSortKey(key);
        setSortDir("asc");
      }
    },
    [sortKey]
  );

  const toggleFilter = useCallback(
    (category: keyof Pick<Filters, "lifecycleStage" | "categoryTag" | "source" | "contentTypeFit">, value: string) => {
      setFilters((prev) => {
        const arr = prev[category];
        return {
          ...prev,
          [category]: arr.includes(value)
            ? arr.filter((v) => v !== value)
            : [...arr, value],
        };
      });
      setCurrentPage(1);
    },
    []
  );

  const clearFilters = useCallback(() => {
    setFilters({
      lifecycleStage: [],
      categoryTag: [],
      source: [],
      contentTypeFit: [],
      qualityMin: "",
      qualityMax: "",
    });
    setReinviteMode(false);
    setCurrentPage(1);
  }, []);

  const handleAddGuest = useCallback(() => {
    startTransition(async () => {
      await addGuest({
        name: newGuest.name,
        xHandle: newGuest.xHandle || undefined,
        email: newGuest.email || undefined,
        bio: newGuest.bio || undefined,
        categoryTags: newGuest.categoryTags.length > 0 ? newGuest.categoryTags : undefined,
        source: newGuest.source || undefined,
      });
      setAddDialogOpen(false);
      setNewGuest({
        name: "",
        xHandle: "",
        email: "",
        bio: "",
        categoryTags: [],
        source: "dm",
      });
    });
  }, [newGuest, startTransition]);

  const hasActiveFilters =
    filters.lifecycleStage.length > 0 ||
    filters.categoryTag.length > 0 ||
    filters.source.length > 0 ||
    filters.contentTypeFit.length > 0 ||
    filters.qualityMin !== "" ||
    filters.qualityMax !== "" ||
    reinviteMode;

  // ─── Sort header helper ─────────────────────────────────────────────────────

  function SortHeader({
    label,
    field,
    className,
  }: {
    label: string;
    field: SortKey;
    className?: string;
  }) {
    const isActive = sortKey === field;
    return (
      <th
        className={cn(
          "p-3 text-xs font-medium uppercase tracking-wider text-zinc-400 cursor-pointer select-none transition-colors hover:text-zinc-200",
          className
        )}
        onClick={() => handleSort(field)}
      >
        <span className="inline-flex items-center gap-1">
          {label}
          <ArrowUpDown
            className={cn(
              "h-3.5 w-3.5",
              isActive ? "text-[#0E61FC]" : "text-zinc-600"
            )}
          />
        </span>
      </th>
    );
  }

  // ─── Quality score color ────────────────────────────────────────────────────

  function qualityColor(score: number): string {
    if (score > 7) return "text-green-400";
    if (score >= 5) return "text-yellow-400";
    return "text-red-400";
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Search */}
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            placeholder="Search guests..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-border-subtle bg-bg-card py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
          />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
              showFilters
                ? "border-[#0E61FC] bg-[#0E61FC]/10 text-[#0E61FC]"
                : "border-border-subtle bg-bg-card text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
            )}
          >
            <SlidersHorizontal size={16} />
            Filters
            {hasActiveFilters && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0E61FC] text-[10px] font-bold text-white">
                {filters.lifecycleStage.length +
                  filters.categoryTag.length +
                  filters.source.length +
                  filters.contentTypeFit.length +
                  (reinviteMode ? 1 : 0)}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setReinviteMode((v) => !v);
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
              reinviteMode
                ? "border-purple-500 bg-purple-500/10 text-purple-400"
                : "border-border-subtle bg-bg-card text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
            )}
          >
            <Star size={16} />
            Reinvite Suggestions
          </button>

          <button
            onClick={() => setAddDialogOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover"
          >
            <Plus size={16} />
            Add Guest
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="rounded-xl border border-border-subtle bg-bg-card p-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-text-muted hover:text-text-primary transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {/* Lifecycle Stage */}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                Lifecycle Stage
              </label>
              <div className="flex flex-col gap-1.5">
                {LIFECYCLE_STAGES.map((stage) => (
                  <label
                    key={stage}
                    className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                  >
                    <input
                      type="checkbox"
                      checked={filters.lifecycleStage.includes(stage)}
                      onChange={() => toggleFilter("lifecycleStage", stage)}
                      className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                    />
                    {formatLabel(stage)}
                  </label>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                Category
              </label>
              <div className="flex flex-col gap-1.5">
                {CATEGORY_OPTIONS.map((cat) => (
                  <label
                    key={cat}
                    className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                  >
                    <input
                      type="checkbox"
                      checked={filters.categoryTag.includes(cat)}
                      onChange={() => toggleFilter("categoryTag", cat)}
                      className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                    />
                    {formatLabel(cat)}
                  </label>
                ))}
              </div>
            </div>

            {/* Source */}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                Source
              </label>
              <div className="flex flex-col gap-1.5">
                {SOURCE_OPTIONS.map((src) => (
                  <label
                    key={src}
                    className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                  >
                    <input
                      type="checkbox"
                      checked={filters.source.includes(src)}
                      onChange={() => toggleFilter("source", src)}
                      className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                    />
                    {formatLabel(src)}
                  </label>
                ))}
              </div>
            </div>

            {/* Content Type */}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                Content Type
              </label>
              <div className="flex flex-col gap-1.5">
                {CONTENT_TYPE_OPTIONS.map((ct) => (
                  <label
                    key={ct}
                    className="inline-flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                  >
                    <input
                      type="checkbox"
                      checked={filters.contentTypeFit.includes(ct)}
                      onChange={() => toggleFilter("contentTypeFit", ct)}
                      className="h-3.5 w-3.5 rounded border-zinc-600 bg-transparent accent-[#0E61FC]"
                    />
                    {formatLabel(ct)}
                  </label>
                ))}
              </div>
            </div>

            {/* Quality Score */}
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-text-muted">
                Quality Score
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  placeholder="Min"
                  value={filters.qualityMin}
                  onChange={(e) => {
                    setFilters((f) => ({ ...f, qualityMin: e.target.value }));
                    setCurrentPage(1);
                  }}
                  className="w-20 rounded-lg border border-border-subtle bg-bg-elevated px-2 py-1.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC]"
                />
                <span className="text-text-muted text-xs">to</span>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  placeholder="Max"
                  value={filters.qualityMax}
                  onChange={(e) => {
                    setFilters((f) => ({ ...f, qualityMax: e.target.value }));
                    setCurrentPage(1);
                  }}
                  className="w-20 rounded-lg border border-border-subtle bg-bg-elevated px-2 py-1.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Guest table */}
      {paginatedGuests.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search || hasActiveFilters ? "No guests match" : "No guests yet"}
          description={
            search || hasActiveFilters
              ? "Try adjusting your search or filters."
              : "Add your first guest to get started."
          }
          action={
            hasActiveFilters ? (
              <button
                onClick={clearFilters}
                className="text-sm text-[#0E61FC] hover:underline"
              >
                Clear all filters
              </button>
            ) : (
              <button
                onClick={() => setAddDialogOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover"
              >
                <Plus size={16} />
                Add Guest
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-bg-elevated">
                <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400 w-10" />
                <SortHeader label="Name" field="name" />
                <SortHeader label="Followers" field="followerCount" />
                <th className="p-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Categories
                </th>
                <SortHeader label="Stage" field="lifecycleStage" />
                <SortHeader label="Quality" field="qualityScore" />
                <SortHeader label="Last Appearance" field="lastAppearanceDate" />
                <SortHeader label="Appearances" field="totalAppearances" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {paginatedGuests.map((guest) => (
                <tr
                  key={guest.id}
                  onClick={() => router.push(`/guests/${guest.id}`)}
                  className="bg-bg-card cursor-pointer transition-colors hover:bg-bg-elevated"
                >
                  {/* Avatar */}
                  <td className="p-3">
                    <Avatar
                      src={guest.profileImageUrl}
                      name={guest.name || "?"}
                      size="sm"
                    />
                  </td>

                  {/* Name + handle */}
                  <td className="p-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-text-primary">
                        {guest.name || "Unnamed"}
                      </span>
                      {guest.xHandle && (
                        <span className="text-xs text-zinc-400">
                          @{guest.xHandle}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Followers */}
                  <td className="p-3 text-text-secondary">
                    {guest.followerCount
                      ? formatFollowerCount(guest.followerCount)
                      : "\u2014"}
                  </td>

                  {/* Category tags */}
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {(guest.categoryTags || []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                      {(guest.categoryTags || []).length > 3 && (
                        <span className="inline-flex rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
                          +{(guest.categoryTags || []).length - 3}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Stage */}
                  <td className="p-3">
                    <StatusBadge
                      status={guest.lifecycleStage || "prospect"}
                      variant="lifecycle"
                    />
                  </td>

                  {/* Quality Score */}
                  <td className="p-3">
                    <span
                      className={cn(
                        "font-semibold tabular-nums",
                        qualityColor(guest.qualityScore ?? 5)
                      )}
                    >
                      {(guest.qualityScore ?? 5).toFixed(1)}
                    </span>
                  </td>

                  {/* Last Appearance */}
                  <td className="p-3 text-text-secondary">
                    {guest.lastAppearanceDate
                      ? formatRelativeTime(guest.lastAppearanceDate)
                      : "Never"}
                  </td>

                  {/* Total Appearances */}
                  <td className="p-3 text-text-secondary tabular-nums">
                    {guest.totalAppearances ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-subtle pt-4">
          <span className="text-sm text-text-muted">
            Showing {(safePage - 1) * ITEMS_PER_PAGE + 1}&ndash;
            {Math.min(safePage * ITEMS_PER_PAGE, sortedGuests.length)} of{" "}
            {sortedGuests.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                // Show first, last, and pages near current
                if (p === 1 || p === totalPages) return true;
                if (Math.abs(p - safePage) <= 1) return true;
                return false;
              })
              .reduce<(number | "ellipsis")[]>((acc, p, i, arr) => {
                if (i > 0 && p - (arr[i - 1] as number) > 1) {
                  acc.push("ellipsis");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((item, i) =>
                item === "ellipsis" ? (
                  <span
                    key={`ellipsis-${i}`}
                    className="flex h-8 w-8 items-center justify-center text-text-muted text-sm"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setCurrentPage(item)}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                      item === safePage
                        ? "bg-[#0E61FC] text-white"
                        : "border border-border-subtle bg-bg-card text-text-muted hover:bg-bg-elevated hover:text-text-primary"
                    )}
                  >
                    {item}
                  </button>
                )
              )}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Add Guest Dialog */}
      <Dialog.Root open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border-subtle bg-bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
              <Dialog.Title className="text-lg font-semibold text-text-primary">
                Add Guest
              </Dialog.Title>
              <Dialog.Close className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary">
                <X size={18} />
              </Dialog.Close>
            </div>

            <div className="space-y-4 px-6 py-5">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Name *
                </label>
                <input
                  type="text"
                  value={newGuest.name}
                  onChange={(e) =>
                    setNewGuest((g) => ({ ...g, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                  placeholder="Guest name"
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
                    value={newGuest.xHandle}
                    onChange={(e) =>
                      setNewGuest((g) => ({ ...g, xHandle: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border-subtle bg-bg-elevated py-2 pl-8 pr-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                    placeholder="handle"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Email
                </label>
                <input
                  type="email"
                  value={newGuest.email}
                  onChange={(e) =>
                    setNewGuest((g) => ({ ...g, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#0E61FC] focus:ring-1 focus:ring-[#0E61FC]/30"
                  placeholder="guest@example.com"
                />
              </div>

              {/* Category Tags */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Category Tags
                </label>
                <TagInput
                  tags={newGuest.categoryTags}
                  onChange={(tags) =>
                    setNewGuest((g) => ({ ...g, categoryTags: tags }))
                  }
                  placeholder="Add tags..."
                  suggestions={[...CATEGORY_OPTIONS]}
                />
              </div>

              {/* Source */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Source
                </label>
                <select
                  value={newGuest.source}
                  onChange={(e) =>
                    setNewGuest((g) => ({ ...g, source: e.target.value }))
                  }
                  className="w-full rounded-lg border border-border-subtle bg-bg-elevated px-3 py-2 text-sm text-text-primary outline-none focus:border-[#0E61FC]"
                >
                  {SOURCE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {formatLabel(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border-subtle px-6 py-4">
              <Dialog.Close className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary">
                Cancel
              </Dialog.Close>
              <button
                onClick={handleAddGuest}
                disabled={!newGuest.name.trim() || isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-wolf-blue px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wolf-blue-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? "Adding..." : "Add Guest"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
