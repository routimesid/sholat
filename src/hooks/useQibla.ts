import { useState, useEffect, useCallback, useRef } from "react";

interface QiblaState {
  direction: number | null;
  compassHeading: number | null;
  qiblaAngle: number | null;
  isSupported: boolean;
  permissionState: "prompt" | "granted" | "denied" | "unsupported";
  error: string | null;
  requestPermission: () => Promise<void>;
}

export function useQibla(
  qiblaDirection: number | null
): QiblaState {
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [permissionState, setPermissionState] = useState<
    "prompt" | "granted" | "denied" | "unsupported"
  >("prompt");
  const [error, setError] = useState<string | null>(null);
  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const isSupported =
    typeof window !== "undefined" && "DeviceOrientationEvent" in window;

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    // Use webkitCompassHeading for iOS, alpha for Android
    const heading =
      (event as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading ??
      (event.alpha !== null ? (360 - event.alpha) % 360 : null);

    if (heading !== null) {
      setCompassHeading(heading);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      setPermissionState("unsupported");
      setError("Sensor kompas tidak tersedia di perangkat ini.");
      return;
    }

    // iOS 13+ requires explicit permission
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
      // Android / desktop — no permission needed
      setPermissionState("granted");
      setError(null);
    }
  }, [isSupported]);

  useEffect(() => {
    if (permissionState !== "granted") return;

    const handler = handleOrientation;
    listenerRef.current = handler;
    window.addEventListener("deviceorientation", handler, true);

    return () => {
      window.removeEventListener("deviceorientation", handler, true);
      listenerRef.current = null;
    };
  }, [permissionState, handleOrientation]);

  const qiblaAngle =
    compassHeading !== null && qiblaDirection !== null
      ? (qiblaDirection - compassHeading + 360) % 360
      : null;

  return {
    direction: qiblaDirection,
    compassHeading,
    qiblaAngle,
    isSupported,
    permissionState,
    error,
    requestPermission,
  };
}
