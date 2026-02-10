"use client";

import { useState, useTransition } from "react";
import { CheckCircle, ExternalLink, AtSign } from "lucide-react";
import { addGuest } from "@/app/actions";

const DAYS = [
  { key: "Monday", short: "Mon" },
  { key: "Tuesday", short: "Tue" },
  { key: "Wednesday", short: "Wed" },
  { key: "Thursday", short: "Thu" },
  { key: "Friday", short: "Fri" },
  { key: "Saturday", short: "Sat" },
  { key: "Sunday", short: "Sun" },
];

export function IntakeForm({ code }: { code: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [xHandle, setXHandle] = useState("");
  const [email, setEmail] = useState("");
  const [talkAbout, setTalkAbout] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);

  function toggleDay(day: string) {
    setAvailability((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !xHandle.trim()) return;

    startTransition(async () => {
      const handle = xHandle.startsWith("@") ? xHandle : `@${xHandle}`;
      await addGuest({
        name: `${firstName.trim()} ${lastName.trim()}`,
        xHandle: handle,
        email: email.trim() || undefined,
        bio: talkAbout.trim() || undefined,
        availabilityDays: availability.length > 0 ? availability : undefined,
        source: "qr_code",
        lifecycleStage: "prospect",
      });
      setSubmitted(true);
    });
  }

  // ── Confirmation Screen ──────────────────────────────────

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        {/* Animated checkmark */}
        <div className="relative mb-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0E61FC]/10">
            <div className="animate-[scaleIn_0.4s_ease-out] flex h-14 w-14 items-center justify-center rounded-full bg-[#0E61FC]">
              <CheckCircle size={28} className="text-white" />
            </div>
          </div>
          {/* Pulse ring */}
          <div className="absolute inset-0 animate-ping rounded-full bg-[#0E61FC]/20" />
        </div>

        <h2 className="mb-2 text-xl font-bold text-white">
          You&apos;re in the Wolf network!
        </h2>
        <p className="mb-6 text-sm text-text-secondary">
          Thanks for signing up. Our team will reach out to you soon about
          upcoming show opportunities.
        </p>

        <div className="flex flex-col gap-3 w-full">
          <a
            href="https://x.com/WolfFinancial"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1a1a1a] transition-colors"
          >
            <ExternalLink size={16} />
            Follow Wolf Financial on X
          </a>
          <a
            href="https://wolffinancial.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-[#1a1a1a] hover:text-white transition-colors"
          >
            <ExternalLink size={16} />
            Visit wolffinancial.com
          </a>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">
            First Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="John"
            className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] transition-colors"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">
            Last Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Doe"
            className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] transition-colors"
          />
        </div>
      </div>

      {/* X Handle */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">
          X Handle <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            <AtSign size={16} />
          </span>
          <input
            type="text"
            required
            value={xHandle}
            onChange={(e) => setXHandle(e.target.value)}
            placeholder="username"
            className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] transition-colors"
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">
          Email <span className="text-xs text-text-muted">(optional)</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] transition-colors"
        />
      </div>

      {/* Talk about */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">
          What do you talk about?{" "}
          <span className="text-xs text-text-muted">(optional)</span>
        </label>
        <textarea
          value={talkAbout}
          onChange={(e) => setTalkAbout(e.target.value)}
          placeholder="e.g. Bitcoin analysis, DeFi protocols, macro economics..."
          rows={3}
          className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none transition-colors"
        />
      </div>

      {/* Availability */}
      <div>
        <label className="mb-2 block text-sm font-medium text-text-secondary">
          Availability
        </label>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((day) => {
            const selected = availability.includes(day.key);
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => toggleDay(day.key)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  selected
                    ? "border-[#0E61FC] bg-[#0E61FC]/10 text-[#0E61FC]"
                    : "border-[#262626] bg-[#0a0a0a] text-text-muted hover:border-[#333333] hover:text-text-secondary"
                }`}
              >
                {day.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={
          isPending ||
          !firstName.trim() ||
          !lastName.trim() ||
          !xHandle.trim()
        }
        className="mt-2 w-full rounded-lg bg-[#0E61FC] py-3 text-sm font-semibold text-white hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                className="opacity-25"
              />
              <path
                d="M4 12a8 8 0 018-8"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="opacity-75"
              />
            </svg>
            Submitting...
          </span>
        ) : (
          "Join the Network"
        )}
      </button>
    </form>
  );
}
