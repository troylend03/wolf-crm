'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  maxWidth?: number;
  size?: 'sm' | 'md';
}

export function InfoTooltip({
  text,
  position = 'top',
  maxWidth = 260,
  size = 'sm',
}: InfoTooltipProps) {
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const iconRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Detect mobile */
  useEffect(() => {
    const mq = window.matchMedia('(hover: none)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  /* Click-outside for mobile */
  useEffect(() => {
    if (!visible || !isMobile) return;
    function handleClick(e: MouseEvent) {
      if (
        iconRef.current &&
        !iconRef.current.contains(e.target as Node) &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setVisible(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [visible, isMobile]);

  const handleMouseEnter = useCallback(() => {
    if (isMobile) return;
    hoverTimeout.current = setTimeout(() => setVisible(true), 200);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (isMobile) return;
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setVisible(false);
  }, [isMobile]);

  const handleClick = useCallback(() => {
    if (isMobile) setVisible((v) => !v);
  }, [isMobile]);

  const iconSize = size === 'sm' ? 14 : 16;

  /* Position classes */
  const positionClasses: Record<string, string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  /* Caret classes */
  const caretClasses: Record<string, string> = {
    top: 'top-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent',
  };

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        ref={iconRef}
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center rounded-full transition-colors focus:outline-none"
        style={{ color: 'var(--text-tertiary)' }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-tertiary)';
        }}
        aria-label="More info"
      >
        <HelpCircle size={iconSize} />
      </button>

      {visible && (
        <div
          ref={popoverRef}
          className={`tooltip-enter absolute z-[60] ${positionClasses[position]}`}
          style={{ maxWidth, width: 'max-content' }}
        >
          <div
            className="rounded-xl px-3 py-2.5 text-xs leading-relaxed shadow-lg"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            {text}
          </div>
          {/* Caret */}
          <div
            className={`absolute h-0 w-0 border-[5px] ${caretClasses[position]}`}
            style={{
              borderColor:
                position === 'top'
                  ? 'var(--bg-elevated) transparent transparent transparent'
                  : position === 'bottom'
                    ? 'transparent transparent var(--bg-elevated) transparent'
                    : position === 'left'
                      ? 'transparent transparent transparent var(--bg-elevated)'
                      : 'transparent var(--bg-elevated) transparent transparent',
            }}
          />
        </div>
      )}
    </span>
  );
}
