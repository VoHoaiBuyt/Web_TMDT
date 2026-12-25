import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* -------------------------------------------------------------------------- */
/*                               Brand SVG Logos                              */
/* -------------------------------------------------------------------------- */

export const AppleLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

export const GoogleLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

/* -------------------------------------------------------------------------- */
/*                               Reduced Motion                               */
/* -------------------------------------------------------------------------- */

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* -------------------------------------------------------------------------- */
/*                              Spotlight Card                                */
/* -------------------------------------------------------------------------- */

interface SpotlightCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'article' | 'div' | 'section';
  children: React.ReactNode;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  as = 'div',
  className = '',
  children,
  onPointerMove,
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && ref.current && !prefersReducedMotion()) {
      const rect = ref.current.getBoundingClientRect();
      ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
    onPointerMove?.(e);
  };

  const Tag = as as React.ElementType;
  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Animated Number                               */
/* -------------------------------------------------------------------------- */

interface AnimatedNumberProps {
  value: number;
  durationMs?: number;
  formatter?: (val: number) => string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  durationMs = 520,
  formatter = (v) => String(Math.round(v)),
  className = '',
}) => {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = value;
    prevRef.current = value;

    if (startVal === endVal || prefersReducedMotion()) {
      setDisplay(endVal);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
};

/* -------------------------------------------------------------------------- */
/*                              Score Gauge Ring                              */
/* -------------------------------------------------------------------------- */

interface ScoreGaugeRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  tone?: 'auto' | 'cyan' | 'emerald' | 'amber' | 'rose';
  className?: string;
}

export const ScoreGaugeRing: React.FC<ScoreGaugeRingProps> = ({
  score,
  size = 64,
  strokeWidth = 5,
  label,
  tone = 'auto',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const resolvedTone =
    tone !== 'auto'
      ? tone
      : clamped >= 85
        ? 'emerald'
        : clamped >= 60
          ? 'amber'
          : 'rose';

  const colorClass = {
    cyan: 'text-cyan-600 dark:text-cyan-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    amber: 'text-amber-600 dark:text-amber-400',
    rose: 'text-rose-600 dark:text-rose-400',
  }[resolvedTone];

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ? `${label}: ${clamped}%` : `${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-zinc-200 dark:text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={`${colorClass} transition-[stroke-dashoffset] duration-700`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={`font-mono-tech font-bold ${size >= 72 ? 'text-base' : 'text-xs'} ${colorClass}`}>
          <AnimatedNumber value={clamped} formatter={(v) => `${Math.round(v)}`} />
          <span className="text-[9px] opacity-80">%</span>
        </span>
        {label && (
          <span className="text-[8px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono-tech">
            {label}
          </span>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Sliding Pill Nav                              */
/* -------------------------------------------------------------------------- */

export interface SlidingPillOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number;
}

interface SlidingPillNavProps {
  options: SlidingPillOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
  pillClassName?: string;
  buttonClassName?: string;
  variant?: 'surface' | 'cyan';
  size?: 'sm' | 'md';
}

export const SlidingPillNav: React.FC<SlidingPillNavProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  pillClassName = '',
  buttonClassName = '',
  variant = 'surface',
  size = 'md',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const update = () => {
      const container = containerRef.current;
      const activeEl = itemRefs.current.get(value);
      if (!container || !activeEl) return;
      const left = activeEl.offsetLeft;
      const width = activeEl.offsetWidth;
      setIndicator({ left, width, ready: true });
    };

    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && containerRef.current) {
      ro.observe(containerRef.current);
      itemRefs.current.forEach((el) => ro.observe(el));
    }
    window.addEventListener('resize', update);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [value, options]);

  const indicatorStyleClass =
    variant === 'cyan'
      ? 'bg-cyan-500 shadow-md shadow-cyan-500/25 border border-cyan-400/80'
      : 'bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200/90 dark:border-cyan-500/35';

  const padClass = size === 'sm' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-1.5 text-xs';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-200/60 dark:bg-white/[0.04] border border-zinc-300/60 dark:border-white/10 ${className}`}
    >
      {/* Hardware-accelerated sliding pill indicator */}
      {indicator.ready && (
        <span
          aria-hidden="true"
          className={`absolute top-1 bottom-1 left-0 rounded-lg pointer-events-none transition-[transform,width] duration-300 ${indicatorStyleClass} ${pillClassName}`}
          style={{
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            width: `${indicator.width}px`,
            transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />
      )}

      {options.map((opt) => {
        const active = opt.id === value;
        const activeTextClass =
          variant === 'cyan'
            ? 'text-zinc-950 font-bold'
            : 'text-cyan-700 dark:text-cyan-300 font-semibold';
        const inactiveTextClass =
          'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium';

        return (
          <button
            key={opt.id}
            ref={(el) => {
              if (el) itemRefs.current.set(opt.id, el);
              else itemRefs.current.delete(opt.id);
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg whitespace-nowrap transition-colors duration-200 cursor-pointer ${padClass} ${
              active ? activeTextClass : inactiveTextClass
            } ${buttonClassName}`}
          >
            {opt.icon}
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                key={opt.badge}
                className={`vg-badge-pop ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono-tech font-bold ${
                  variant === 'cyan' && active
                    ? 'bg-zinc-950/15 text-zinc-950'
                    : 'bg-cyan-500 text-zinc-950'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                           Dialog A11y Focus Hook                           */
/* -------------------------------------------------------------------------- */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDialogA11y(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus into dialog on open
    const focusTimer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus({ preventScroll: true });
      } else {
        container.focus({ preventScroll: true });
      }
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !container.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (!active || active === last || !container.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocused && typeof prevFocused.focus === 'function') {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return dialogRef;
}
