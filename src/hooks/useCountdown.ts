import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

type Status = 'idle' | 'running' | 'paused' | 'done';

/**
 * Compte à rebours basé sur l'horloge (Date.now), donc juste même si
 * l'app passe en arrière-plan quelques instants.
 * Tant qu'il n'a pas démarré (idle), il affiche toujours `durationSec`.
 */
export function useCountdown(durationSec: number, onDone?: () => void, tickMs = 100) {
  const [status, setStatus] = useState<Status>('idle');
  const [leftMs, setLeftMs] = useState(durationSec * 1000);
  const endAt = useRef<number | null>(null);
  const leftRef = useRef(durationSec * 1000);
  const statusRef = useRef<Status>('idle');
  const onDoneRef = useRef(onDone);

  useLayoutEffect(() => {
    onDoneRef.current = onDone;
  });

  const setStat = (s: Status) => {
    statusRef.current = s;
    setStatus(s);
  };

  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => {
      const left = Math.max(0, (endAt.current ?? 0) - Date.now());
      leftRef.current = left;
      setLeftMs(left);
      if (left <= 0) {
        clearInterval(id);
        statusRef.current = 'done';
        setStatus('done');
        onDoneRef.current?.();
      }
    }, tickMs);
    return () => clearInterval(id);
  }, [status, tickMs]);

  const start = useCallback(
    (overrideSec?: number) => {
      const ms =
        overrideSec != null
          ? overrideSec * 1000
          : statusRef.current === 'paused'
            ? leftRef.current
            : durationSec * 1000;
      leftRef.current = ms;
      setLeftMs(ms);
      endAt.current = Date.now() + ms;
      setStat('running');
    },
    [durationSec],
  );

  const pause = useCallback(() => {
    if (endAt.current) leftRef.current = Math.max(0, endAt.current - Date.now());
    setLeftMs(leftRef.current);
    setStat('paused');
  }, []);

  const reset = useCallback(
    (sec = durationSec) => {
      endAt.current = null;
      leftRef.current = sec * 1000;
      setLeftMs(sec * 1000);
      setStat('idle');
    },
    [durationSec],
  );

  const remainingMs = status === 'idle' ? durationSec * 1000 : leftMs;

  return {
    status,
    remainingMs,
    remainingSec: remainingMs / 1000,
    progress: durationSec > 0 ? Math.min(1, 1 - remainingMs / (durationSec * 1000)) : 1,
    start,
    pause,
    reset,
  };
}
