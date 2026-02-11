'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

/* ──────────────────────────────────────────────
   Context types
   ────────────────────────────────────────────── */

interface OnboardingContextValue {
  /** Whether the welcome tour has been completed */
  hasCompletedTour: boolean;
  /** Whether the tour is currently active */
  tourActive: boolean;
  /** Start the welcome tour */
  startTour: () => void;
  /** Complete (dismiss) the welcome tour */
  completeTour: () => void;
  /** Whether the help panel is open */
  helpPanelOpen: boolean;
  /** Toggle the help panel */
  toggleHelpPanel: () => void;
  /** Current page path */
  currentPage: string;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(
  undefined,
);

const TOUR_KEY = 'wolf-tour-completed';
const HELP_KEY = 'wolf-help-open';

/* ──────────────────────────────────────────────
   Provider
   ────────────────────────────────────────────── */

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [hasCompletedTour, setHasCompletedTour] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [helpPanelOpen, setHelpPanelOpen] = useState(false);

  /* Read localStorage on mount (SSR-safe) */
  useEffect(() => {
    const tourCompleted = localStorage.getItem(TOUR_KEY);
    if (!tourCompleted) {
      setHasCompletedTour(false);
      setTourActive(true);
    }

    const helpOpen = localStorage.getItem(HELP_KEY);
    if (helpOpen === 'true') {
      setHelpPanelOpen(true);
    }
  }, []);

  const startTour = useCallback(() => {
    setTourActive(true);
  }, []);

  const completeTour = useCallback(() => {
    setTourActive(false);
    setHasCompletedTour(true);
    localStorage.setItem(TOUR_KEY, 'true');
  }, []);

  const toggleHelpPanel = useCallback(() => {
    setHelpPanelOpen((prev) => {
      const next = !prev;
      localStorage.setItem(HELP_KEY, String(next));
      return next;
    });
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        hasCompletedTour,
        tourActive,
        startTour,
        completeTour,
        helpPanelOpen,
        toggleHelpPanel,
        currentPage: pathname,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

/* ──────────────────────────────────────────────
   Hook
   ────────────────────────────────────────────── */

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx)
    throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
