import { useState, useEffect, useCallback, useRef } from "react";

interface QiblaState {
  direction: number | null;
  /** Smoothed compass heading in [0, 360) */
  compassHeading: number | null;
  /** Unwrapped continuous heading for smooth CSS rotation without 359°→0° snapping */
  continuousHeading: number | null;
  /** Shortest-path Qibla needle angle relative to device heading [0, 360) */
  qiblaAngle: number | null;
  /** Continuous Qibla needle angle for smooth CSS rotation */
  continuousQiblaAngle: number | null;
  /** True when sensor provides absolute magnetic/true north */
  isAbsolute: boolean;
  /** True when permission was granted but device emitted no compass events (e.g. desktop) */
  sensorUnavailable: boolean;
  isSupported: boolean;
  permissionState: "prompt" | "granted" | "denied" | "unsupported";
  error: string | null;
  requestPermission: () => Promise<void>;
}

function getScreenOrientationAngle(): number {
  if (typeof window === "undefined") return 0;
  if (window.screen?.orientation?.angle !== undefined) {
    return window.screen.orientation.angle;
  }
  const legacy = (window as Window & { orientation?: number }).orientation;
  return typeof legacy === "number" ? legacy : 0;
}

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Shortest angular delta from `prev` to `next` in (-180, 180].
 */
function shortestDelta(prev: number, next: number): number {
  let diff = ((next - prev + 540) % 360) - 180;
  if (diff <= -180) diff += 360;
  return diff;
}

export function useQibla(qiblaDirection: number | null): QiblaState {
  const isSupported =
    typeof window !== "undefined" && "DeviceOrientationEvent" in window;

  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [continuousHeading, setContinuousHeading] = useState<number | null>(null);
  const [isAbsolute, setIsAbsolute] = useState(false);
  const [sensorUnavailable, setSensorUnavailable] = useState(false);
  const [permissionState, setPermissionState] = useState<
    "prompt" | "granted" | "denied" | "unsupported"
  >(() => (isSupported ? "prompt" : "unsupported"));
  const [error, setError] = useState<string | null>(null);

  const smoothContinuousRef = useRef<number | null>(null);
  const hasAbsoluteRef = useRef(false);
  const receivedEventRef = useRef(false);

  const applyRawHeading = useCallback((rawDeg: number, absolute: boolean) => {
    receivedEventRef.current = true;
    setSensorUnavailable(false);
    if (absolute) {
      hasAbsoluteRef.current = true;
      setIsAbsolute(true);
    }

    const screenAngle = getScreenOrientationAngle();
    const compensated = normalizeAngle(rawDeg + screenAngle);

    if (smoothContinuousRef.current === null) {
      smoothContinuousRef.current = compensated;
    } else {
      const prevNorm = normalizeAngle(smoothContinuousRef.current);
      const delta = shortestDelta(prevNorm, compensated);
      // Low-pass filter (alpha = 0.25) to reduce magnetometer jitter
      smoothContinuousRef.current += delta * 0.25;
    }

    setContinuousHeading(smoothContinuousRef.current);
    setCompassHeading(normalizeAngle(smoothContinuousRef.current));
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      setPermissionState("unsupported");
      setError("Sensor kompas tidak tersedia di perangkat ini.");
      return;
    }

    const DOE = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof DOE.requestPermission === "function") {
      try {
        const result = await DOE.requestPermission();
        if (result === "granted") {
          setPermissionState("granted");
          setError(null);
        } else {
          setPermissionState("denied");
          setError("Izin akses kompas ditolak.");
        }
      } catch {
        setPermissionState("denied");
        setError("Gagal meminta izin kompas.");
      }
    } else {
      setPermissionState("granted");
      setError(null);
    }
  }, [isSupported]);

  useEffect(() => {
    if (permissionState !== "granted") return;

    receivedEventRef.current = false;
    hasAbsoluteRef.current = false;

    const handleAbsolute = (event: DeviceOrientationEvent) => {
      if (event.alpha === null) return;
      applyRawHeading(normalizeAngle(360 - event.alpha), true);
    };

    const handleStandard = (event: DeviceOrientationEvent) => {
      const webkitHeading = (
        event as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading;

      // iOS Safari provides true magnetic heading via webkitCompassHeading
      if (typeof webkitHeading === "number" && !Number.isNaN(webkitHeading)) {
        applyRawHeading(webkitHeading, true);
        return;
      }

      // If deviceorientationabsolute already supplies true north on Android, ignore relative events
      if (hasAbsoluteRef.current) return;

      if (event.alpha !== null) {
        applyRawHeading(
          normalizeAngle(360 - event.alpha),
          Boolean(event.absolute)
        );
      }
    };

    // Listen to BOTH: Android Chrome fires `deviceorientationabsolute` for true magnetic north
    window.addEventListener(
      "deviceorientationabsolute" as keyof WindowEventMap,
      handleAbsolute as EventListener,
      true
    );
    window.addEventListener("deviceorientation", handleStandard, true);

    // Detect devices without magnetometer (e.g. desktop browsers)
    const sensorTimer = setTimeout(() => {
      if (!receivedEventRef.current) {
        setSensorUnavailable(true);
      }
    }, 2500);

    return () => {
      clearTimeout(sensorTimer);
      window.removeEventListener(
        "deviceorientationabsolute" as keyof WindowEventMap,
        handleAbsolute as EventListener,
        true
      );
      window.removeEventListener("deviceorientation", handleStandard, true);
    };
  }, [permissionState, applyRawHeading]);

  const qiblaAngle =
    compassHeading !== null && qiblaDirection !== null
      ? normalizeAngle(qiblaDirection - compassHeading)
      : null;

  const continuousQiblaAngle =
    continuousHeading !== null && qiblaDirection !== null
      ? qiblaDirection - continuousHeading
      : null;

  return {
    direction: qiblaDirection,
    compassHeading,
    continuousHeading,
    qiblaAngle,
    continuousQiblaAngle,
    isAbsolute,
    sensorUnavailable,
    isSupported,
    permissionState,
    error,
    requestPermission,
  };
}
