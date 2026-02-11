'use client';

import { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Mail,
  Phone,
  MessageSquare,
  ChevronDown,
  Check,
  Instagram,
  Linkedin,
} from 'lucide-react';
import { Avatar } from '@/components/shared/avatar';

// ─── Types ────────────────────────────────────────────────────────────────────

type Channel = 'x_dm' | 'email' | 'instagram' | 'linkedin' | 'manual';

interface GuestInfo {
  name: string;
  xHandle: string;
  email: string | null;
}

interface ShowInfo {
  name: string;
  date: string;
  time: string;
}

interface DmComposerProps {
  open: boolean;
  onClose: () => void;
  guest: GuestInfo;
  show: ShowInfo;
  onSend: (data: {
    channel: Channel;
    message: string;
    guestId: string;
    contentBlockId: string;
  }) => void;
}

// ─── Templates ────────────────────────────────────────────────────────────────

interface MessageTemplate {
  id: string;
  name: string;
  content: string;
}

const TEMPLATES: MessageTemplate[] = [
  {
    id: 'new_guest',
    name: 'New Guest Invite',
    content:
      'Hey {guest_name}! We\'d love to have you on {show_name} on {date} at {time}. Are you available?',
  },
  {
    id: 'returning',
    name: 'Returning Guest',
    content:
      'Hey {guest_name}! Always great having you on. We\'d love to bring you back for {show_name} on {date} at {time}. Down?',
  },
  {
    id: 'premium',
    name: 'Premium / Large Name',
    content:
      'Hi {guest_name}, we\'re huge fans of your work. We\'d be honored to have you join us on {show_name} ({date} at {time}). Our audience would love to hear your perspective. Let us know if you\'re interested!',
  },
  {
    id: 'follow_up',
    name: 'Follow-Up',
    content:
      'Hey {guest_name}, just circling back on our invite for {show_name} on {date} at {time}. Would love to lock you in! Let me know.',
  },
];

// ─── Wolf Accounts (Demo) ─────────────────────────────────────────────────────

interface WolfAccount {
  id: string;
  handle: string;
  label: string;
}

const WOLF_ACCOUNTS: WolfAccount[] = [
  { id: 'wolf', handle: '@WolfFinancial', label: 'Wolf Financial' },
  { id: 'gav', handle: '@GavBlaxberg', label: 'Gav Blaxberg' },
  { id: 'evan', handle: '@EvanWolf', label: 'Evan Wolf' },
];

// ─── Channel Config ───────────────────────────────────────────────────────────

const CHANNELS: { value: Channel; label: string; icon: typeof Send }[] = [
  { value: 'x_dm', label: 'X DM', icon: MessageSquare },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'instagram', label: 'Instagram', icon: Instagram },
  { value: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { value: 'manual', label: 'Log Manual', icon: Phone },
];

// ─── Helper ───────────────────────────────────────────────────────────────────

function fillTemplate(
  template: string,
  guest: GuestInfo,
  show: ShowInfo
): string {
  return template
    .replace(/{guest_name}/g, guest.name.split(' ')[0])
    .replace(/{show_name}/g, show.name)
    .replace(/{date}/g, show.date)
    .replace(/{time}/g, show.time);
}

function getActionLabel(channel: Channel): string {
  switch (channel) {
    case 'x_dm':
      return 'Send DM';
    case 'email':
      return 'Send Email';
    case 'instagram':
      return 'Send IG DM';
    case 'linkedin':
      return 'Send LinkedIn';
    case 'manual':
      return 'Log Outreach';
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DmComposer({
  open,
  onClose,
  guest,
  show,
  onSend,
}: DmComposerProps) {
  const [channel, setChannel] = useState<Channel>('x_dm');
  const [selectedAccount, setSelectedAccount] = useState(WOLF_ACCOUNTS[0]);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [message, setMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  // Fill template on mount and when template/guest/show changes
  useEffect(() => {
    setMessage(fillTemplate(selectedTemplate.content, guest, show));
  }, [selectedTemplate, guest, show]);

  // Reset state when opening
  useEffect(() => {
    if (open) {
      setChannel('x_dm');
      setSelectedAccount(WOLF_ACCOUNTS[0]);
      setSelectedTemplate(TEMPLATES[0]);
      setShowSuccess(false);
      setAccountDropdownOpen(false);
    }
  }, [open]);

  // Close account dropdown on click outside
  useEffect(() => {
    if (!accountDropdownOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target as Node)) {
        setAccountDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [accountDropdownOpen]);

  function handleSend() {
    onSend({
      channel,
      message,
      guestId: '',
      contentBlockId: '',
    });
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onClose();
    }, 1500);
  }

  const charLimit = channel === 'x_dm' ? 280 : channel === 'linkedin' ? 1900 : null;
  const isOverLimit = charLimit ? message.length > charLimit : false;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-2xl">
        {/* Success Overlay */}
        {showSuccess && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl" style={{ backgroundColor: 'color-mix(in srgb, var(--bg-secondary) 95%, transparent)' }}>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#22c55e]/10">
              <Check className="h-6 w-6 text-[#22c55e]" />
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {channel === 'x_dm'
                ? 'DM Sent!'
                : channel === 'email'
                  ? 'Email Sent!'
                  : channel === 'instagram'
                    ? 'IG DM Sent!'
                    : channel === 'linkedin'
                      ? 'LinkedIn Message Sent!'
                      : 'Outreach Logged!'}
            </p>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">
              Invite to {guest.name} recorded
            </p>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-[var(--text-primary)]">
              Invite {guest.name}
            </h2>
            <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)]">
              to {show.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-tertiary)] transition-colors hover:bg-white/5 hover:text-[var(--text-primary)]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* Guest Preview */}
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2.5">
            <Avatar name={guest.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {guest.name}
              </p>
              <p className="truncate text-xs text-[var(--text-tertiary)]">
                @{guest.xHandle}
              </p>
            </div>
          </div>

          {/* Send From */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Send From
            </label>
            <div className="relative" ref={accountDropdownRef}>
              <button
                onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] transition-colors hover:border-[#444444]"
              >
                <span>{selectedAccount.label} ({selectedAccount.handle})</span>
                <ChevronDown className="h-4 w-4 text-[var(--text-tertiary)]" />
              </button>
              {accountDropdownOpen && (
                <div className="absolute left-0 top-full z-10 mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] py-1 shadow-xl">
                  {WOLF_ACCOUNTS.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => {
                        setSelectedAccount(account);
                        setAccountDropdownOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-white/5 ${
                        selectedAccount.id === account.id
                          ? 'text-[#0E61FC]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {selectedAccount.id === account.id && (
                        <Check className="h-3 w-3" />
                      )}
                      <span
                        className={
                          selectedAccount.id === account.id ? '' : 'pl-5'
                        }
                      >
                        {account.label}{' '}
                        <span className="text-[var(--text-tertiary)]">
                          {account.handle}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Channel Selector */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Channel
            </label>
            <div className="flex gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] p-1">
              {CHANNELS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setChannel(value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                    channel === value
                      ? 'bg-[#0E61FC] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Template Selector */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
              Template
            </label>
            <select
              value={selectedTemplate.id}
              onChange={(e) => {
                const tmpl = TEMPLATES.find((t) => t.id === e.target.value);
                if (tmpl) setSelectedTemplate(tmpl);
              }}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-hover)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
            >
              {TEMPLATES.map((tmpl) => (
                <option key={tmpl.id} value={tmpl.id}>
                  {tmpl.name}
                </option>
              ))}
            </select>
          </div>

          {/* Message Textarea */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-[var(--text-secondary)]">
                Message
              </label>
              {charLimit && (
                <span
                  className={`text-xs font-medium ${
                    isOverLimit ? 'text-[#ef4444]' : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  {message.length}/{charLimit}
                </span>
              )}
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className={`w-full resize-none rounded-lg border bg-[var(--bg-hover)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-1 ${
                isOverLimit
                  ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-[#ef4444]'
                  : 'border-[var(--border)] focus:border-[#0E61FC] focus:ring-[#0E61FC]'
              }`}
              placeholder="Write your message..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[#444444] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim() || isOverLimit}
            className="flex items-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0A4FD4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {getActionLabel(channel)}
          </button>
        </div>
      </div>
    </div>
  );
}
