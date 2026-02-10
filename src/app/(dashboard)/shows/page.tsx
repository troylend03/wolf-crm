'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Calendar, Radio, X } from 'lucide-react';
import { ShowManager } from '@/components/shows/show-manager';
import { EmptyState } from '@/components/shared/empty-state';
import type { ShowFormat } from '@/types';
import type { ShowCardData } from '@/components/shows/show-manager';

// ─── Demo Data ──────────────────────────────────────────────────────────────────

const INITIAL_SHOWS: ShowCardData[] = [
  {
    id: '1',
    name: 'Wolf Financial Daily Space',
    color: '#0E61FC',
    format: 'spaces',
    defaultDayOfWeek: 'Mon-Fri',
    defaultTime: '11:00',
    defaultDurationMinutes: 60,
    guestSlots: 3,
    active: true,
  },
  {
    id: '2',
    name: 'Wolf Bitcoin Weekly',
    color: '#f59e0b',
    format: 'spaces',
    defaultDayOfWeek: 'Tuesday',
    defaultTime: '14:00',
    defaultDurationMinutes: 90,
    guestSlots: 2,
    active: true,
  },
  {
    id: '3',
    name: 'Wolf Trading Live',
    color: '#22c55e',
    format: 'livestream',
    defaultDayOfWeek: 'Wednesday',
    defaultTime: '12:00',
    defaultDurationMinutes: 60,
    guestSlots: 2,
    active: true,
  },
  {
    id: '4',
    name: 'Wolf Interviews',
    color: '#a855f7',
    format: 'recording',
    defaultDayOfWeek: 'Thursday',
    defaultTime: '15:00',
    defaultDurationMinutes: 45,
    guestSlots: 1,
    active: true,
  },
  {
    id: '5',
    name: 'Wolf After Hours',
    color: '#ef4444',
    format: 'spaces',
    defaultDayOfWeek: 'Friday',
    defaultTime: '20:00',
    defaultDurationMinutes: 120,
    guestSlots: 3,
    active: true,
  },
];

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
  'Mon-Fri',
  'Weekdays',
  'Weekends',
];

const FORMAT_OPTIONS: { value: ShowFormat; label: string }[] = [
  { value: 'spaces', label: 'Spaces' },
  { value: 'livestream', label: 'Livestream' },
  { value: 'recording', label: 'Recording' },
];

// ─── Modal Form State ───────────────────────────────────────────────────────────

interface ShowFormState {
  name: string;
  color: string;
  format: ShowFormat;
  defaultDayOfWeek: string;
  defaultTime: string;
  defaultDurationMinutes: number;
  guestSlots: number;
}

const EMPTY_FORM: ShowFormState = {
  name: '',
  color: '#0E61FC',
  format: 'spaces',
  defaultDayOfWeek: 'Monday',
  defaultTime: '11:00',
  defaultDurationMinutes: 60,
  guestSlots: 2,
};

// ─── Page Component ─────────────────────────────────────────────────────────────

export default function ShowsPage() {
  const router = useRouter();
  const [shows, setShows] = useState<ShowCardData[]>(INITIAL_SHOWS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShowId, setEditingShowId] = useState<string | null>(null);
  const [form, setForm] = useState<ShowFormState>(EMPTY_FORM);

  // ── Handlers ────────────────────────────────────────────────────────────────

  function openAddModal() {
    setEditingShowId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(show: ShowCardData) {
    setEditingShowId(show.id);
    setForm({
      name: show.name,
      color: show.color,
      format: show.format,
      defaultDayOfWeek: show.defaultDayOfWeek ?? 'Monday',
      defaultTime: show.defaultTime ?? '11:00',
      defaultDurationMinutes: show.defaultDurationMinutes ?? 60,
      guestSlots: show.guestSlots ?? 2,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingShowId(null);
  }

  function handleSave() {
    if (!form.name.trim()) return;

    if (editingShowId) {
      // Update existing
      setShows((prev) =>
        prev.map((s) =>
          s.id === editingShowId
            ? {
                ...s,
                name: form.name,
                color: form.color,
                format: form.format,
                defaultDayOfWeek: form.defaultDayOfWeek,
                defaultTime: form.defaultTime,
                defaultDurationMinutes: form.defaultDurationMinutes,
                guestSlots: form.guestSlots,
              }
            : s,
        ),
      );
    } else {
      // Create new
      const newShow: ShowCardData = {
        id: Date.now().toString(),
        name: form.name,
        color: form.color,
        format: form.format,
        defaultDayOfWeek: form.defaultDayOfWeek,
        defaultTime: form.defaultTime,
        defaultDurationMinutes: form.defaultDurationMinutes,
        guestSlots: form.guestSlots,
        active: true,
      };
      setShows((prev) => [...prev, newShow]);
    }

    closeModal();
  }

  function handleToggleActive(show: ShowCardData) {
    setShows((prev) =>
      prev.map((s) => (s.id === show.id ? { ...s, active: !s.active } : s)),
    );
  }

  function handleDelete(show: ShowCardData) {
    setShows((prev) => prev.filter((s) => s.id !== show.id));
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Shows</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage your recurring show templates and schedules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              // In production: generate content blocks from show templates
              // For demo: navigate to calendar
              router.push('/calendar');
            }}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[#444444] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2 focus:ring-offset-[var(--bg)]"
          >
            <Calendar className="h-4 w-4" />
            Generate This Week&apos;s Schedule
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] focus:outline-none focus:ring-2 focus:ring-[#0E61FC] focus:ring-offset-2 focus:ring-offset-[var(--bg)]"
          >
            <Plus className="h-4 w-4" />
            Add Show
          </button>
        </div>
      </div>

      {/* Shows Grid */}
      {shows.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {shows.map((show) => (
            <ShowManager
              key={show.id}
              show={show}
              onEdit={openEditModal}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Radio}
          title="No shows yet"
          description="Create your first recurring show template to start scheduling content blocks and inviting guests."
          action={{ label: 'Add Show', onClick: openAddModal }}
        />
      )}

      {/* ── Add / Edit Modal ──────────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />

          {/* Modal Content */}
          <div className="relative z-10 w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {editingShowId ? 'Edit Show' : 'Add Show'}
              </h2>
              <button
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-tertiary)] transition-colors hover:bg-white/5 hover:text-[var(--text-primary)]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4 px-6 py-5">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                  Show Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Wolf Financial Daily Space"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                />
              </div>

              {/* Color + Format (side by side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent p-0.5"
                    />
                    <input
                      type="text"
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Format
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value as ShowFormat })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Day + Time (side by side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Default Day
                  </label>
                  <select
                    value={form.defaultDayOfWeek}
                    onChange={(e) => setForm({ ...form, defaultDayOfWeek: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  >
                    {DAYS_OF_WEEK.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Default Time
                  </label>
                  <input
                    type="time"
                    value={form.defaultTime}
                    onChange={(e) => setForm({ ...form, defaultTime: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>

              {/* Duration + Guest Slots (side by side) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={form.defaultDurationMinutes}
                    onChange={(e) =>
                      setForm({ ...form, defaultDurationMinutes: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Guest Slots
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={form.guestSlots}
                    onChange={(e) =>
                      setForm({ ...form, guestSlots: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] px-6 py-4">
              <button
                onClick={closeModal}
                className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[#444444] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!form.name.trim()}
                className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingShowId ? 'Save Changes' : 'Create Show'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
