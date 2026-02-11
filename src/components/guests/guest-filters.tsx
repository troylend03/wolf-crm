'use client';

import { useState } from 'react';
import { Filter, X, Sparkles, ChevronDown, RotateCcw } from 'lucide-react';
import { InfoTooltip } from '@/components/onboarding/info-tooltip';

export interface GuestFilters {
  categoryTags: string[];
  contentTypeFit: string[];
  lifecycleStage: string;
  qualityScoreMin: number | null;
  lastAppearance: string;
  source: string;
  reinviteSuggestions: boolean;
  flag: string;
  region: string;
  partnershipPotential: string;
  rotationCandidates: boolean;
  platformAvailability: 'all' | 'has_x' | 'has_instagram' | 'has_linkedin' | 'has_email';
}

export const DEFAULT_FILTERS: GuestFilters = {
  categoryTags: [],
  contentTypeFit: [],
  lifecycleStage: 'all',
  qualityScoreMin: null,
  lastAppearance: 'anytime',
  source: 'all',
  reinviteSuggestions: false,
  flag: 'all',
  region: 'all',
  partnershipPotential: 'all',
  rotationCandidates: false,
  platformAvailability: 'all',
};

interface GuestFiltersBarProps {
  filters: GuestFilters;
  onChange: (filters: GuestFilters) => void;
  onReset: () => void;
}

const CATEGORY_OPTIONS = [
  'trader', 'analyst', 'reporter', 'influencer', 'crypto',
  'macro', 'options', 'stocks', 'bitcoin', 'defi',
];

const CONTENT_TYPE_OPTIONS = [
  { value: 'spaces', label: 'Spaces' },
  { value: 'livestream', label: 'Livestream' },
  { value: 'recording', label: 'Recording' },
];

const LIFECYCLE_OPTIONS = [
  { value: 'all', label: 'All Stages' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'responded', label: 'Responded' },
  { value: 'appeared', label: 'Appeared' },
  { value: 'retained', label: 'Retained' },
  { value: 'advocate', label: 'Advocate' },
  { value: 'paused', label: 'Paused' },
];

const QUALITY_OPTIONS = [
  { value: null, label: 'Any' },
  { value: 7, label: '7+' },
  { value: 8, label: '8+' },
  { value: 9, label: '9+' },
];

const LAST_APPEARANCE_OPTIONS = [
  { value: 'anytime', label: 'Anytime' },
  { value: 'never', label: 'Never' },
  { value: '30', label: '30+ days ago' },
  { value: '60', label: '60+ days ago' },
  { value: '90', label: '90+ days ago' },
];

const SOURCE_OPTIONS = [
  { value: 'all', label: 'All Sources' },
  { value: 'dm', label: 'DM' },
  { value: 'conference', label: 'Conference' },
  { value: 'drippy', label: 'Drippy' },
  { value: 'referral', label: 'Referral' },
  { value: 'inbound', label: 'Inbound' },
  { value: 'qr_code', label: 'QR Code' },
];

const FLAG_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'none', label: 'No Flags' },
  { value: 'caution', label: 'Caution' },
  { value: 'red_flag', label: 'Red Flag' },
  { value: 'blacklisted', label: 'Blacklisted' },
  { value: 'flagged', label: 'Any Flag' },
];

const REGION_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'US - East Coast', label: 'US - East Coast' },
  { value: 'US - West Coast', label: 'US - West Coast' },
  { value: 'US - Central', label: 'US - Central' },
  { value: 'Europe - UK', label: 'Europe - UK' },
  { value: 'Europe - Western', label: 'Europe - Western' },
  { value: 'Europe - Eastern', label: 'Europe - Eastern' },
  { value: 'Asia', label: 'Asia' },
  { value: 'Africa', label: 'Africa' },
  { value: 'Australia', label: 'Australia' },
];

const PARTNERSHIP_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'affiliate', label: 'Affiliate' },
  { value: 'client', label: 'Client' },
  { value: 'street_team', label: 'Street Team' },
  { value: 'sponsor', label: 'Sponsor' },
  { value: 'collaborator', label: 'Collaborator' },
];

const PLATFORM_OPTIONS = [
  { value: 'all', label: 'All Platforms' },
  { value: 'has_x', label: 'Has X' },
  { value: 'has_instagram', label: 'Has Instagram' },
  { value: 'has_linkedin', label: 'Has LinkedIn' },
  { value: 'has_email', label: 'Has Email' },
];

function hasActiveFilters(filters: GuestFilters): boolean {
  return (
    filters.categoryTags.length > 0 ||
    filters.contentTypeFit.length > 0 ||
    filters.lifecycleStage !== 'all' ||
    filters.qualityScoreMin !== null ||
    filters.lastAppearance !== 'anytime' ||
    filters.source !== 'all' ||
    filters.reinviteSuggestions ||
    filters.flag !== 'all' ||
    filters.region !== 'all' ||
    filters.partnershipPotential !== 'all' ||
    filters.rotationCandidates ||
    filters.platformAvailability !== 'all'
  );
}

function activeFilterCount(filters: GuestFilters): number {
  return [
    filters.categoryTags.length > 0,
    filters.contentTypeFit.length > 0,
    filters.lifecycleStage !== 'all',
    filters.qualityScoreMin !== null,
    filters.lastAppearance !== 'anytime',
    filters.source !== 'all',
    filters.reinviteSuggestions,
    filters.flag !== 'all',
    filters.region !== 'all',
    filters.partnershipPotential !== 'all',
    filters.rotationCandidates,
    filters.platformAvailability !== 'all',
  ].filter(Boolean).length;
}

export function GuestFiltersBar({ filters, onChange, onReset }: GuestFiltersBarProps) {
  const [open, setOpen] = useState(false);
  const active = hasActiveFilters(filters);

  const toggleCategoryTag = (tag: string) => {
    const next = filters.categoryTags.includes(tag)
      ? filters.categoryTags.filter((t) => t !== tag)
      : [...filters.categoryTags, tag];
    onChange({ ...filters, categoryTags: next });
  };

  const toggleContentType = (type: string) => {
    const next = filters.contentTypeFit.includes(type)
      ? filters.contentTypeFit.filter((t) => t !== type)
      : [...filters.contentTypeFit, type];
    onChange({ ...filters, contentTypeFit: next });
  };

  const toggleReinvite = () => {
    onChange({ ...filters, reinviteSuggestions: !filters.reinviteSuggestions });
  };

  const toggleRotation = () => {
    onChange({ ...filters, rotationCandidates: !filters.rotationCandidates });
  };

  return (
    <div className="space-y-3">
      {/* Toggle row */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setOpen(!open)}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            active
              ? 'border-[#0E61FC]/50 bg-[#0E61FC]/10 text-[#0E61FC]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          Filters
          {active && (
            <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0E61FC] text-[10px] font-bold text-white">
              {activeFilterCount(filters)}
            </span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        <button
          onClick={toggleReinvite}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            filters.reinviteSuggestions
              ? 'border-[#f59e0b]/50 bg-[#f59e0b]/10 text-[#fbbf24]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Reinvite Suggestions
          <InfoTooltip text="Show guests the CRM thinks are ready to be re-invited based on history and patterns." />
        </button>

        <button
          onClick={toggleRotation}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
            filters.rotationCandidates
              ? 'border-[#8b5cf6]/50 bg-[#8b5cf6]/10 text-[#a78bfa]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Rotation Candidates
          <InfoTooltip text="Guests who haven't appeared in 90+ days. Good candidates to bring back." />
        </button>

        {active && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>

      {/* Expanded filter controls */}
      {open && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-4">
          {/* Category Tags */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              <span>Category Tags</span>
              <InfoTooltip text="Filter by area of expertise — trader, analyst, crypto, macro, etc." />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleCategoryTag(tag)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    filters.categoryTags.includes(tag)
                      ? 'bg-[#0E61FC]/20 text-[#0E61FC] ring-1 ring-[#0E61FC]/50'
                      : 'bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Content Type Fit */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              <span>Content Type Fit</span>
              <InfoTooltip text="Formats this guest is willing to join. Spaces = X audio, Livestream = video, Recording = pre-recorded." />
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TYPE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="inline-flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.contentTypeFit.includes(opt.value)}
                    onChange={() => toggleContentType(opt.value)}
                    className="h-3.5 w-3.5 rounded border-[var(--border)] bg-[var(--bg-hover)] text-[#0E61FC] focus:ring-[#0E61FC] focus:ring-offset-0"
                  />
                  <span className="text-sm text-[var(--text-secondary)]">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Row of selects — row 1 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Lifecycle Stage */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Lifecycle Stage</span>
                <InfoTooltip text="Pipeline stage from Prospect (new) to Advocate (loyal regular)." />
              </label>
              <select
                value={filters.lifecycleStage}
                onChange={(e) =>
                  onChange({ ...filters, lifecycleStage: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {LIFECYCLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Quality Score */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Quality Score</span>
                <InfoTooltip text="A 0-10 rating based on on-air performance, reliability, and audience engagement." />
              </label>
              <select
                value={filters.qualityScoreMin === null ? 'any' : String(filters.qualityScoreMin)}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    qualityScoreMin: e.target.value === 'any' ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {QUALITY_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value === null ? 'any' : String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Last Appearance */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Last Appearance</span>
                <InfoTooltip text="How long since this guest was last on any Wolf show. Find people due for a return." />
              </label>
              <select
                value={filters.lastAppearance}
                onChange={(e) =>
                  onChange({ ...filters, lastAppearance: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {LAST_APPEARANCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Source */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Source</span>
                <InfoTooltip text="How this guest entered the CRM — DM outreach, referral, event signup, etc." />
              </label>
              <select
                value={filters.source}
                onChange={(e) =>
                  onChange({ ...filters, source: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {SOURCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row of selects — row 2 (new filters) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Flag */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Flag</span>
                <InfoTooltip text="Guest warnings. Blacklisted = banned. Red Flag = serious concern. Caution = minor note." />
              </label>
              <select
                value={filters.flag}
                onChange={(e) =>
                  onChange({ ...filters, flag: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {FLAG_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Region */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Region</span>
                <InfoTooltip text="Geographic region. Useful for scheduling around time zones." />
              </label>
              <select
                value={filters.region}
                onChange={(e) =>
                  onChange({ ...filters, region: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {REGION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Partnership Potential */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Partnership Potential</span>
                <InfoTooltip text="Business opportunities — affiliate deals, sponsorships, collaborations." />
              </label>
              <select
                value={filters.partnershipPotential}
                onChange={(e) =>
                  onChange({ ...filters, partnershipPotential: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {PARTNERSHIP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Platform Availability */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                <span>Platform</span>
                <InfoTooltip text="Filter by which platforms the guest has accounts on — X, Instagram, LinkedIn, Email." />
              </label>
              <select
                value={filters.platformAvailability}
                onChange={(e) =>
                  onChange({ ...filters, platformAvailability: e.target.value as GuestFilters['platformAvailability'] })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-hover)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
