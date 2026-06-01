import { useEffect, useState } from 'react';

interface TimerProps {
  startTimeMs: number;
  className?: string;
}

export function formatGameLength(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Timer component that isolates per-second re-renders to avoid
 * re-rendering entire parent pages (like InGamePage).
 */
export function Timer({ startTimeMs, className }: TimerProps) {
  const [seconds, setSeconds] = useState(() =>
    Math.max(0, Math.floor((Date.now() - startTimeMs) / 1000))
  );

  useEffect(() => {
    const tick = () => {
      setSeconds(Math.max(0, Math.floor((Date.now() - startTimeMs) / 1000)));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startTimeMs]);

  return <span className={className}>{formatGameLength(seconds)}</span>;
}
