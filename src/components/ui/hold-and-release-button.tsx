import { useCallback, useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

interface HoldAndReleaseButtonProps {
  onHoldComplete: () => void;
  holdDurationMs?: number;
  label?: string;
  holdingLabel?: string;
  className?: string;
}

export function HoldAndReleaseButton({
  onHoldComplete,
  holdDurationMs = 1200,
  label = 'Hold to Delete',
  holdingLabel = 'Keep holding...',
  className = '',
}: HoldAndReleaseButtonProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const stopHold = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startTimeRef.current = null;
    setIsHolding(false);
    if (!completedRef.current) {
      setProgress(0);
    }
  }, []);

  const startHold = useCallback(() => {
    if (isHolding) return;
    completedRef.current = false;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (startTimeRef.current === null) return;
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        completedRef.current = true;
        rafRef.current = null;
        setIsHolding(false);
        setProgress(0);
        onHoldComplete();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [holdDurationMs, isHolding, onHoldComplete]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        startHold();
      }}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          stopHold();
        }
      }}
      className={`relative inline-flex min-w-[152px] cursor-pointer select-none items-center justify-center gap-2 overflow-hidden rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-rose-600 transition-none"
        style={{ width: `${progress}%` }}
      />

      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors duration-150 ${
          progress > 45 ? 'text-white' : 'text-rose-700'
        }`}
      >
        <Trash2 className="h-4 w-4" />
        <span>{isHolding ? holdingLabel : label}</span>
      </span>
    </button>
  );
}
