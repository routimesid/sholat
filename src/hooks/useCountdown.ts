import { useState, useEffect, useRef, useCallback } from "react";

export function useCountdown(targetTime: Date | null) {
  const [remaining, setRemaining] = useState<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const calculateRemaining = useCallback(() => {
    if (!targetTime) return 0;
    return Math.max(
      0,
      Math.floor((targetTime.getTime() - Date.now()) / 1000)
    );
  }, [targetTime]);

  useEffect(() => {
    if (!targetTime) {
      setRemaining(0);
      return;
    }

    setRemaining(calculateRemaining());
    intervalRef.current = setInterval(() => {
      const r = calculateRemaining();
      setRemaining(r);
      if (r <= 0 && intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [targetTime, calculateRemaining]);

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const formatted =
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return { remaining, hours, minutes, seconds, formatted };
}
