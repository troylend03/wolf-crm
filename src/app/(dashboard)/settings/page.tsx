'use client';

import { useState, useCallback } from 'react';
import {
  Settings,
  Link2,
  Bell,
  Plug,
  Copy,
  Check,
  Plus,
  Sun,
  Moon,
  Twitter,
  MessageSquare,
  Pencil,
  Trash2,
} from 'lucide-react';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';
import { useTheme } from '@/lib/theme';
import type { DmTemplate, DmTemplateCategory } from '@/types';

/* ──────────────────────────────────────────────
   Tab definitions
   ────────────────────────────────────────────── */

const TABS = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'templates', label: 'DM Templates', icon: MessageSquare },
  { id: 'intake', label: 'Intake Links', icon: Link2 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Plug },
] as const;

type TabId = (typeof TABS)[number]['id'];

/* ──────────────────────────────────────────────
   Helper: shared input styles
   ────────────────────────────────────────────── */

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
};

/* ──────────────────────────────────────────────
   Settings Page
   ────────────────────────────────────────────── */

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('general');

  /* General tab state */
  const [teamName, setTeamName] = useState('Wolf Financial');
  const [timezone, setTimezone] = useState('America/New_York');
  const [defaultFormat, setDefaultFormat] = useState('spaces');

  /* Intake Links tab state */
  const [intakeLinks, setIntakeLinks] = useState([
    { id: '1', code: 'wolf-guest-2026', label: 'Default Guest Intake', createdAt: '2026-01-15' },
    { id: '2', code: 'btc-weekly-vip', label: 'BTC Weekly VIP', createdAt: '2026-02-01' },
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  /* Notifications tab state */
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [dmNotifs, setDmNotifs] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);

  /* DM Templates tab state */
  const [templates, setTemplates] = useState<DmTemplate[]>([
    {
      id: 'tpl-1',
      name: 'Standard Invite',
      category: 'invite',
      content: 'Hey {guest_name}! We\'d love to have you on {show_name} on {date} at {time}. Would you be down to join us? Let me know!',
    },
    {
      id: 'tpl-2',
      name: 'Premium Invite',
      category: 'invite',
      content: 'Hi {guest_name}, big fan of your work! We\'re hosting {show_name} on {date} at {time} and think your insights would be incredible. Would you be interested in joining as a featured guest? {personal_note}',
    },
    {
      id: 'tpl-3',
      name: 'Post-Show Thank You',
      category: 'thank_you',
      content: 'Hey {guest_name}! Just wanted to say thank you so much for coming on {show_name} today. You absolutely crushed it! We\'d love to have you back anytime.',
    },
    {
      id: 'tpl-4',
      name: 'Premium Thank You',
      category: 'thank_you',
      content: 'Hi {guest_name}, thank you for joining {show_name} on {date}. The audience loved your segment! {personal_note} Looking forward to having you back soon.',
    },
    {
      id: 'tpl-5',
      name: 'Gentle Follow-Up',
      category: 'follow_up',
      content: 'Hey {guest_name}! Just following up on our earlier message about {show_name}. We\'d still love to have you on if you\'re available. No pressure at all — just let us know!',
    },
  ]);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<DmTemplateCategory>('invite');

  /* Integrations tab state */
  const [xConnected] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');

  /* ── Handlers ── */

  const handleCopyLink = useCallback(
    async (code: string, id: string) => {
      try {
        await navigator.clipboard.writeText(
          `${window.location.origin}/intake/${code}`,
        );
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      } catch {
        // Clipboard API not available — silently fail
        console.warn('Clipboard API not available');
      }
    },
    [],
  );

  const handleStartEdit = useCallback((template: DmTemplate) => {
    setEditingTemplateId(template.id);
    setEditName(template.name);
    setEditContent(template.content);
    setEditCategory(template.category);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingTemplateId) return;
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === editingTemplateId
          ? { ...t, name: editName, content: editContent, category: editCategory }
          : t
      )
    );
    setEditingTemplateId(null);
  }, [editingTemplateId, editName, editContent, editCategory]);

  const handleCancelEdit = useCallback(() => {
    setEditingTemplateId(null);
  }, []);

  const handleDeleteTemplate = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      if (editingTemplateId === id) setEditingTemplateId(null);
    }
  }, [editingTemplateId]);

  const handleAddTemplate = useCallback(() => {
    const newTemplate: DmTemplate = {
      id: `tpl-${Date.now()}`,
      name: 'New Template',
      category: 'custom',
      content: '',
    };
    setTemplates((prev) => [...prev, newTemplate]);
    handleStartEdit(newTemplate);
  }, [handleStartEdit]);

  const handleNewIntakeLink = useCallback(() => {
    const newCode = `link-${Date.now().toString(36)}`;
    setIntakeLinks((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        code: newCode,
        label: 'New Intake Link',
        createdAt: new Date().toISOString().split('T')[0],
      },
    ]);
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Page heading */}
      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Settings
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          Manage your workspace preferences and integrations.
        </p>
      </div>

      {/* ── Tab Navigation ── */}
      <div
        className="-mx-1 overflow-x-auto"
        style={{ scrollbarWidth: 'none' }}
      >
        <div className="flex gap-1 px-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="focus-ring flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors"
                style={{
                  color: active
                    ? 'var(--accent)'
                    : 'var(--text-secondary)',
                  backgroundColor: active
                    ? 'color-mix(in srgb, var(--accent) 10%, transparent)'
                    : 'transparent',
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tab Panels ── */}
      <div
        className="rounded-2xl p-6"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* ────── General ────── */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            {/* Team Name */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Team Name
              </label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            {/* Timezone */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              >
                <option value="America/New_York">Eastern (ET)</option>
                <option value="America/Chicago">Central (CT)</option>
                <option value="America/Denver">Mountain (MT)</option>
                <option value="America/Los_Angeles">Pacific (PT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>

            {/* Default Show Format */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Default Show Format
              </label>
              <select
                value={defaultFormat}
                onChange={(e) => setDefaultFormat(e.target.value)}
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              >
                <option value="spaces">X Spaces</option>
                <option value="livestream">Livestream</option>
                <option value="recording">Recording</option>
              </select>
            </div>

            {/* Theme Toggle */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Theme
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleTheme}
                  className="focus-ring flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {theme === 'dark' ? (
                    <Moon size={16} />
                  ) : (
                    <Sun size={16} />
                  )}
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </button>
                <span
                  className="text-xs"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  Click to switch
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ────── DM Templates ────── */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Manage your DM templates for guest outreach.
                </p>
                <InfoTooltip text="Reusable message templates with variables like {guest_name} and {show_name} that auto-fill when composing a DM." />
              </div>
              <button
                onClick={handleAddTemplate}
                className="focus-ring flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white transition-colors"
                style={{ backgroundColor: 'var(--accent)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
              >
                <Plus size={14} />
                Add Template
              </button>
            </div>

            {/* Group templates by category */}
            {(['invite', 'thank_you', 'follow_up', 'custom'] as DmTemplateCategory[]).map(
              (category) => {
                const categoryTemplates = templates.filter((t) => t.category === category);
                if (categoryTemplates.length === 0) return null;

                const categoryLabel: Record<DmTemplateCategory, string> = {
                  invite: 'Invite Templates',
                  thank_you: 'Thank You Templates',
                  follow_up: 'Follow-Up Templates',
                  custom: 'Custom Templates',
                };

                const categoryColor: Record<DmTemplateCategory, string> = {
                  invite: '#0E61FC',
                  thank_you: '#22c55e',
                  follow_up: '#f59e0b',
                  custom: '#a855f7',
                };

                return (
                  <div key={category} className="space-y-3">
                    <h3
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {categoryLabel[category]}
                    </h3>
                    {categoryTemplates.map((template) => {
                      const isEditing = editingTemplateId === template.id;

                      if (isEditing) {
                        return (
                          <div
                            key={template.id}
                            className="rounded-xl p-4 space-y-3"
                            style={{
                              backgroundColor: 'var(--bg-elevated)',
                              border: '1px solid var(--accent)',
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Template name"
                                className="focus-ring flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                                style={inputStyle}
                              />
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value as DmTemplateCategory)}
                                className="focus-ring rounded-lg px-3 py-2 text-sm outline-none"
                                style={inputStyle}
                              >
                                <option value="invite">Invite</option>
                                <option value="thank_you">Thank You</option>
                                <option value="follow_up">Follow-Up</option>
                                <option value="custom">Custom</option>
                              </select>
                            </div>
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              placeholder="Template content... Use variables like {guest_name}, {show_name}, {date}, {time}, {personal_note}"
                              rows={4}
                              className="focus-ring w-full rounded-lg px-3 py-2 text-sm outline-none resize-none"
                              style={inputStyle}
                            />
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={handleCancelEdit}
                                className="focus-ring rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
                                style={{
                                  color: 'var(--text-secondary)',
                                  backgroundColor: 'var(--bg-hover)',
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleSaveEdit}
                                className="focus-ring rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors"
                                style={{ backgroundColor: 'var(--accent)' }}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={template.id}
                          className="flex items-start gap-4 rounded-xl px-4 py-3"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border)',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p
                                className="text-sm font-medium"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {template.name}
                              </p>
                              <span
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                                style={{
                                  backgroundColor: `${categoryColor[template.category]}15`,
                                  color: categoryColor[template.category],
                                }}
                              >
                                {template.category.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <p
                              className="text-xs line-clamp-2"
                              style={{ color: 'var(--text-tertiary)' }}
                            >
                              {template.content}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleStartEdit(template)}
                              className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                              style={{ color: 'var(--text-secondary)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                              aria-label={`Edit ${template.name}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteTemplate(template.id)}
                              className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                              style={{ color: 'var(--text-secondary)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                                e.currentTarget.style.color = '#ef4444';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                              }}
                              aria-label={`Delete ${template.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }
            )}

            {/* Variable reference */}
            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
              }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  Available Variables
                </p>
                <InfoTooltip text="{guest_name} = first name. {show_name} = show title. {date} = show date. {time} = show time." />
              </div>
              <div className="flex flex-wrap gap-2">
                {['{guest_name}', '{show_name}', '{date}', '{time}', '{personal_note}'].map(
                  (variable) => (
                    <code
                      key={variable}
                      className="rounded-md px-2 py-1 text-xs font-mono"
                      style={{
                        backgroundColor: 'var(--bg-hover)',
                        color: 'var(--accent)',
                      }}
                    >
                      {variable}
                    </code>
                  )
                )}
              </div>
              <p
                className="text-xs mt-2"
                style={{ color: 'var(--text-tertiary)' }}
              >
                These variables will be replaced with actual values when sending DMs.
              </p>
            </div>
          </div>
        )}

        {/* ────── Intake Links ────── */}
        {activeTab === 'intake' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <p
                  className="text-sm font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Share these links with potential guests to collect their information.
                </p>
                <InfoTooltip text="Public signup links with QR codes for events. Scanned submissions appear in your guest database automatically." />
              </div>
              <button
                onClick={handleNewIntakeLink}
                className="focus-ring flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white transition-colors"
                style={{ backgroundColor: 'var(--accent)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    'var(--accent)';
                }}
              >
                <Plus size={14} />
                New Intake Link
              </button>
            </div>

            <div className="space-y-3">
              {intakeLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center gap-4 rounded-xl px-4 py-3"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {link.label}
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs font-mono"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      /intake/{link.code}
                    </p>
                  </div>
                  <span
                    className="shrink-0 text-xs"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    {link.createdAt}
                  </span>
                  <button
                    onClick={() => handleCopyLink(link.code, link.id)}
                    className="focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors"
                    style={{ color: 'var(--text-secondary)' }}
                    aria-label={`Copy link for ${link.label}`}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        'transparent';
                    }}
                  >
                    {copiedId === link.id ? (
                      <Check size={14} style={{ color: 'var(--success)' }} />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ────── Notifications ────── */}
        {activeTab === 'notifications' && (
          <div className="space-y-5">
            <ToggleRow
              label="Email Notifications"
              description="Receive email alerts for guest responses and show reminders."
              enabled={emailNotifs}
              onToggle={() => setEmailNotifs((v) => !v)}
            />
            <ToggleRow
              label="DM Notifications"
              description="Get notified via X DMs when guests accept or decline."
              enabled={dmNotifs}
              onToggle={() => setDmNotifs((v) => !v)}
            />
            <ToggleRow
              label="In-App Notifications"
              description="Show notification badges and alerts within the CRM."
              enabled={inAppNotifs}
              onToggle={() => setInAppNotifs((v) => !v)}
            />
          </div>
        )}

        {/* ────── Integrations ────── */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            {/* X / Twitter Connection */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                X / Twitter
              </label>
              <div
                className="flex items-center gap-4 rounded-xl px-4 py-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: xConnected
                      ? 'color-mix(in srgb, var(--success) 15%, transparent)'
                      : 'var(--bg-hover)',
                    color: xConnected
                      ? 'var(--success)'
                      : 'var(--text-tertiary)',
                  }}
                >
                  <Twitter size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {xConnected
                      ? 'Connected as @WolfFinancial'
                      : 'Not Connected'}
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    {xConnected
                      ? 'Send DMs and look up guests directly.'
                      : 'Connect your X account to send DMs and look up guests.'}
                  </p>
                </div>
                <button
                  className="focus-ring shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: xConnected
                      ? 'var(--bg-hover)'
                      : 'var(--accent)',
                    color: xConnected
                      ? 'var(--text-primary)'
                      : '#ffffff',
                  }}
                >
                  {xConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>

            {/* Webhook URL */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Webhook URL
              </label>
              <p
                className="mb-2 text-xs"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Receive POST requests when events happen in the CRM.
              </p>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://your-server.com/webhook"
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Toggle Row Sub-Component
   ────────────────────────────────────────────── */

function ToggleRow({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p
          className="text-sm font-medium"
          style={{ color: 'var(--text-primary)' }}
        >
          {label}
        </p>
        <p
          className="mt-0.5 text-xs"
          style={{ color: 'var(--text-tertiary)' }}
        >
          {description}
        </p>
      </div>
      <button
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className="focus-ring relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200"
        style={{
          backgroundColor: enabled
            ? 'var(--accent)'
            : 'var(--bg-hover)',
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200"
          style={{
            transform: enabled
              ? 'translateX(20px)'
              : 'translateX(0)',
          }}
        />
      </button>
    </div>
  );
}
