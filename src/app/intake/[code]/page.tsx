'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

/* ──────────────────────────────────────────────
   Valid intake codes
   ────────────────────────────────────────────── */

const VALID_CODES: Record<string, { showName: string; hostName: string }> = {
  'wolf-guest-2026': {
    showName: 'Wolf Financial Shows',
    hostName: 'Wolf Financial',
  },
  'btc-weekly-vip': {
    showName: 'Wolf Bitcoin Weekly',
    hostName: 'Scott (Wolf)',
  },
  'wolf-spaces': {
    showName: 'Wolf Daily Space',
    hostName: 'Wolf Financial',
  },
};

/* ──────────────────────────────────────────────
   Available days
   ────────────────────────────────────────────── */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ──────────────────────────────────────────────
   Shared input styles
   ────────────────────────────────────────────── */

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
};

/* ──────────────────────────────────────────────
   Intake Form Page
   ────────────────────────────────────────────── */

export default function IntakePage() {
  const params = useParams();
  const code = typeof params.code === 'string' ? params.code : '';
  const config = VALID_CODES[code];

  /* Form state */
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [xHandle, setXHandle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [topics, setTopics] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /* ── Day toggle ── */
  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1200));

    console.log('[INTAKE] Submission:', {
      code,
      firstName,
      lastName,
      xHandle,
      email,
      phone,
      selectedDays,
      topics,
    });

    setSubmitting(false);
    setSubmitted(true);
  };

  /* ── Invalid code ── */
  if (!config) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center p-4"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="w-full max-w-md text-center">
          <div
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--danger) 15%, transparent)',
              color: 'var(--danger)',
            }}
          >
            <AlertCircle size={32} />
          </div>
          <h1
            className="text-xl font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            Invalid Intake Link
          </h1>
          <p
            className="mt-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            This intake link is not valid or has expired. Please contact the
            show host for a new link.
          </p>
        </div>
      </div>
    );
  }

  /* ── Success state ── */
  if (submitted) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center p-4"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="w-full max-w-md text-center">
          <div
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--success) 15%, transparent)',
              color: 'var(--success)',
            }}
          >
            <CheckCircle2 size={32} />
          </div>
          <h1
            className="text-xl font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            You&apos;re In!
          </h1>
          <p
            className="mt-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Thanks, {firstName}! Your information has been submitted to{' '}
            <strong>{config.hostName}</strong>. You&apos;ll hear from them soon
            about upcoming appearances on {config.showName}.
          </p>
        </div>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div
      className="flex min-h-dvh items-start justify-center p-4 pt-12 sm:pt-20"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      <div className="w-full max-w-lg">
        {/* Wolf branding */}
        <div className="mb-8 text-center">
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            W
          </div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {config.showName}
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Guest intake form &middot; Hosted by {config.hostName}
          </p>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 sm:p-8"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="space-y-5">
            {/* Name row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  First Name{' '}
                  <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
              <div>
                <label
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Last Name{' '}
                  <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* X Handle */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                X Handle
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  @
                </span>
                <input
                  type="text"
                  value={xHandle}
                  onChange={(e) => setXHandle(e.target.value)}
                  placeholder="username"
                  className="focus-ring w-full rounded-xl py-2.5 pl-8 pr-4 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Email <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="focus-ring w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            {/* Available Days */}
            <div>
              <label
                className="mb-2 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Available Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const selected = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className="focus-ring rounded-xl px-3.5 py-2 text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--accent)'
                          : 'var(--bg-elevated)',
                        color: selected
                          ? '#ffffff'
                          : 'var(--text-secondary)',
                        border: selected
                          ? '1px solid var(--accent)'
                          : '1px solid var(--border)',
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topics */}
            <div>
              <label
                className="mb-1.5 block text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Topics You Can Discuss
              </label>
              <textarea
                value={topics}
                onChange={(e) => setTopics(e.target.value)}
                placeholder="Bitcoin, macro economics, trading strategies, DeFi..."
                rows={3}
                className="focus-ring w-full resize-none rounded-xl px-4 py-2.5 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="focus-ring flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent)' }}
              onMouseEnter={(e) => {
                if (!submitting)
                  e.currentTarget.style.backgroundColor =
                    'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit'
              )}
            </button>
          </div>
        </form>

        {/* Footer */}
        <p
          className="mt-6 text-center text-xs"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Powered by Wolf CRM
        </p>
      </div>
    </div>
  );
}
