'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { GuestSource } from '@/types';

interface GuestQuickAddData {
  name: string;
  xHandle: string;
  email: string;
  source: GuestSource | '';
}

interface GuestQuickAddProps {
  open: boolean;
  onClose: () => void;
  onSave: (guest: GuestQuickAddData) => void;
}

const SOURCE_OPTIONS: { value: GuestSource; label: string }[] = [
  { value: 'dm', label: 'DM' },
  { value: 'conference', label: 'Conference' },
  { value: 'drippy', label: 'Drippy' },
  { value: 'referral', label: 'Referral' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'qr_code', label: 'QR Code' },
];

export function GuestQuickAdd({ open, onClose, onSave }: GuestQuickAddProps) {
  const [form, setForm] = useState<GuestQuickAddData>({
    name: '',
    xHandle: '',
    email: '',
    source: '',
  });

  const handleSave = () => {
    if (!form.name.trim()) return;
    onSave(form);
    setForm({ name: '', xHandle: '', email: '', source: '' });
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Quick Add Guest</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Name <span className="text-[#f87171]">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Guest name"
              autoFocus
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
            />
          </div>

          {/* X Handle */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              X Handle
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--text-tertiary)]">
                @
              </span>
              <input
                type="text"
                value={form.xHandle}
                onChange={(e) =>
                  setForm({ ...form, xHandle: e.target.value.replace('@', '') })
                }
                placeholder="handle"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] py-2 pl-7 pr-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="guest@example.com"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
            />
          </div>

          {/* Source */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Source
            </label>
            <select
              value={form.source}
              onChange={(e) =>
                setForm({ ...form, source: e.target.value as GuestSource | '' })
              }
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
            >
              <option value="">Select source...</option>
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!form.name.trim()}
            className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Guest
          </button>
        </div>
      </div>
    </div>
  );
}
