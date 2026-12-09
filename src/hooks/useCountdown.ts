import { useState, useEffect, useRef } from "react";

interface UseCountdownOptions {
  /** Called once when the target time is reached */
  onComplete?: () => void;
}

export function useCountdown(
  targetTime: Date | null,
  options?: UseCountdownOptions
) {
  const targetMs = targetTime ? targetTime.getTime() : null;
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const completedTargetRef = useRef<number | null>(null);
  const onCompleteRef = useRef(options?.onComplete);

  useEffect(() => {
    onCompleteRef.current = options?.onComplete;
  }, [options?.onComplete]);

  useEffect(() => {
    if (targetMs === null) return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      if (current >= targetMs && completedTargetRef.current !== targetMs) {
        completedTargetRef.current = targetMs;
        onCompleteRef.current?.();
      }
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  // Use Math.ceil so remaining stays >= 1s until Date.now() actually passes targetMs
  // (prevents freezing at 00:00 up to 999ms before the prayer transition).
  const remaining =
    targetMs === null ? 0 : Math.max(0, Math.ceil((targetMs - nowMs) / 1000));

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const formatted =
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return { remaining, hours, minutes, seconds, formatted, nowMs };
}
