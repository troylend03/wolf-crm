'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, ChevronLeft, X, Sparkles } from 'lucide-react';
import { useOnboarding } from './onboarding-provider';

/* ──────────────────────────────────────────────
   Tour step definitions
   ────────────────────────────────────────────── */

interface TourStep {
  id: string;
  title: string;
  body: string;
  targetSelector: string | null;
  position: 'center' | 'right' | 'bottom' | 'left';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Wolf CRM',
    body: "This is your command center for managing every guest on Wolf Financial shows. Let's show you around — it only takes a minute.",
    targetSelector: null,
    position: 'center',
  },
  {
    id: 'sidebar',
    title: 'Navigation',
    body: 'Use the sidebar to jump between pages. Dashboard is your overview. Guests is your contact list. Invites handles booking. Calendar shows your schedule.',
    targetSelector: 'aside',
    position: 'right',
  },
  {
    id: 'dashboard-stats',
    title: 'Your Key Metrics',
    body: 'These cards track your guest pipeline at a glance. Keep an eye on Fill Rate (are shows booked?) and Response Rate (are guests replying?).',
    targetSelector: '[data-tour="dashboard-stats"]',
    position: 'bottom',
  },
  {
    id: 'search',
    title: 'Find Anything Fast',
    body: 'Press CMD+K (or Ctrl+K) to open the search palette. Find any guest, show, or action instantly. You can even type natural questions like "find a crypto trader with high energy."',
    targetSelector: '[data-tour="search-button"]',
    position: 'bottom',
  },
  {
    id: 'guests',
    title: 'Your Guest Database',
    body: 'The Guests page is your full contact list. Every person who has appeared on or been invited to a Wolf show lives here. Filter by expertise, quality, region, and more.',
    targetSelector: null,
    position: 'center',
  },
  {
    id: 'invites',
    title: 'Book Guests for Shows',
    body: 'The Invites page is your booking hub. It suggests the best-fit guests for upcoming shows and lets you send DMs directly from the CRM.',
    targetSelector: null,
    position: 'center',
  },
  {
    id: 'done',
    title: "You're All Set!",
    body: 'Look for the (?) icons throughout the app — they explain every term and feature. And you can always reopen this tour from the help button in the bottom-left corner.',
    targetSelector: null,
    position: 'center',
  },
];

/* ──────────────────────────────────────────────
   Component
   ────────────────────────────────────────────── */

export function WelcomeTour() {
  const { tourActive, completeTour } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const step = TOUR_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  /* Calculate spotlight position */
  useEffect(() => {
    if (!tourActive || !step.targetSelector) {
      setSpotlightRect(null);
      return;
    }

    const el = document.querySelector(step.targetSelector);
    if (!el) {
      setSpotlightRect(null);
      return;
    }

    const updateRect = () => {
      setSpotlightRect(el.getBoundingClientRect());
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [tourActive, currentStep, step.targetSelector]);

  /* Lock body scroll */
  useEffect(() => {
    if (tourActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [tourActive]);

  const handleNext = useCallback(() => {
    if (isLast) {
      completeTour();
    } else {
      setCurrentStep((s) => s + 1);
    }
  }, [isLast, completeTour]);

  const handleBack = useCallback(() => {
    if (!isFirst) setCurrentStep((s) => s - 1);
  }, [isFirst]);

  const handleSkip = useCallback(() => {
    completeTour();
  }, [completeTour]);

  /* Card position styles */
  const cardStyle = useMemo(() => {
    if (!spotlightRect || step.position === 'center') {
      return {
        position: 'fixed' as const,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }

    const pad = 16;

    switch (step.position) {
      case 'right':
        return {
          position: 'fixed' as const,
          top: `${spotlightRect.top + 20}px`,
          left: `${spotlightRect.right + pad}px`,
        };
      case 'bottom':
        return {
          position: 'fixed' as const,
          top: `${spotlightRect.bottom + pad}px`,
          left: `${spotlightRect.left}px`,
        };
      case 'left':
        return {
          position: 'fixed' as const,
          top: `${spotlightRect.top + 20}px`,
          right: `${window.innerWidth - spotlightRect.left + pad}px`,
        };
      default:
        return {
          position: 'fixed' as const,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        };
    }
  }, [spotlightRect, step.position]);

  /* Overlay clip-path for spotlight cutout */
  const overlayStyle = useMemo(() => {
    if (!spotlightRect) return {};

    const pad = 8;
    const x = spotlightRect.left - pad;
    const y = spotlightRect.top - pad;
    const w = spotlightRect.width + pad * 2;
    const h = spotlightRect.height + pad * 2;
    const r = 12;

    return {
      clipPath: `polygon(
        0% 0%, 0% 100%, ${x}px 100%, ${x}px ${y + r}px,
        ${x + r}px ${y}px, ${x + w - r}px ${y}px, ${x + w}px ${y + r}px,
        ${x + w}px ${y + h - r}px, ${x + w - r}px ${y + h}px,
        ${x + r}px ${y + h}px, ${x}px ${y + h - r}px, ${x}px 100%,
        100% 100%, 100% 0%
      )`,
    };
  }, [spotlightRect]);

  if (!tourActive) return null;

  return (
    <div className="fixed inset-0 z-[90]">
      {/* Dark overlay (with optional spotlight cutout) */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          ...overlayStyle,
        }}
        onClick={handleSkip}
      />

      {/* Spotlight ring (pulse animation around target) */}
      {spotlightRect && (
        <div
          className="onboarding-spotlight pointer-events-none absolute rounded-xl"
          style={{
            top: spotlightRect.top - 8,
            left: spotlightRect.left - 8,
            width: spotlightRect.width + 16,
            height: spotlightRect.height + 16,
            border: '2px solid rgba(14, 97, 252, 0.5)',
          }}
        />
      )}

      {/* Tour card */}
      <div
        ref={cardRef}
        className="z-[91] w-[90vw] max-w-[400px] rounded-2xl border shadow-2xl"
        style={{
          ...cardStyle,
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-1">
          <div className="flex items-center gap-2">
            <Sparkles
              size={18}
              style={{ color: 'var(--accent)' }}
            />
            <h3
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {step.title}
            </h3>
          </div>
          <button
            onClick={handleSkip}
            className="rounded-lg p-1 transition-colors"
            style={{ color: 'var(--text-tertiary)' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color =
                'var(--text-secondary)';
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color =
                'var(--text-tertiary)';
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                'transparent';
            }}
            aria-label="Skip tour"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <p
          className="px-5 py-3 text-sm leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {step.body}
        </p>

        {/* Footer */}
        <div
          className="flex items-center justify-between border-t px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, i) => (
              <div
                key={i}
                className="h-1.5 rounded-full transition-all duration-200"
                style={{
                  width: i === currentStep ? 16 : 6,
                  backgroundColor:
                    i === currentStep
                      ? 'var(--accent)'
                      : i < currentStep
                        ? 'var(--accent)'
                        : 'var(--border)',
                  opacity: i <= currentStep ? 1 : 0.4,
                }}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                onClick={handleBack}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                style={{
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--bg-hover)',
                }}
              >
                <ChevronLeft size={14} />
                Back
              </button>
            )}
            {isFirst && (
              <button
                onClick={handleSkip}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Skip Tour
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex items-center gap-1 rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition-colors"
              style={{ backgroundColor: 'var(--accent)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  'var(--accent)';
              }}
            >
              {isLast ? 'Get Started' : 'Next'}
              {!isLast && <ChevronRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
