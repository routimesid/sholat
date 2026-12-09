import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface QiblaMapViewProps {
  latitude: number;
  longitude: number;
  qiblaDirection: number;
}

// Ka'bah coordinates (Masjidil Haram, Makkah)
const KAABAH_LAT = 21.4225;
const KAABAH_LNG = 39.8262;

/**
 * Interpolate true great-circle (spherical geodesic) coordinates between two lat/lng points.
 * Prevents the Mercator rhumb-line distortion of a 2-point polyline.
 */
function computeGreatCirclePath(
  lat1Deg: number,
  lng1Deg: number,
  lat2Deg: number,
  lng2Deg: number,
  segments = 64
): [number, number][] {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;
  const lat1 = lat1Deg * toRad;
  const lng1 = lng1Deg * toRad;
  const lat2 = lat2Deg * toRad;
  const lng2 = lng2Deg * toRad;

  const x1 = Math.cos(lat1) * Math.cos(lng1);
  const y1 = Math.cos(lat1) * Math.sin(lng1);
  const z1 = Math.sin(lat1);

  const x2 = Math.cos(lat2) * Math.cos(lng2);
  const y2 = Math.cos(lat2) * Math.sin(lng2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);

  if (omega < 1e-6) {
    return [
      [lat1Deg, lng1Deg],
      [lat2Deg, lng2Deg],
    ];
  }

  const sinOmega = Math.sin(omega);
  const points: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const a = Math.sin((1 - f) * omega) / sinOmega;
    const b = Math.sin(f * omega) / sinOmega;

    const x = a * x1 + b * x2;
    const y = a * y1 + b * y2;
    const z = a * z1 + b * z2;

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg;
    const lng = Math.atan2(y, x) * toDeg;
    points.push([lat, lng]);
  }

  return points;
}

export default function QiblaMapView({
  latitude,
  longitude,
  qiblaDirection,
}: QiblaMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: [latitude, longitude],
      zoom: 5,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // User marker
    const userIcon = L.divIcon({
      html: `<div style="width:14px;height:14px;background:#2563eb;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      className: "",
    });
    L.marker([latitude, longitude], { icon: userIcon })
      .addTo(map)
      .bindPopup("Lokasi Anda");

    // Ka'bah marker
    const kaabahIcon = L.divIcon({
      html: `<div style="width:22px;height:22px;background:#111;border:2px solid #d4af37;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#d4af37;font-size:11px;font-weight:bold">🕋</div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      className: "",
    });
    L.marker([KAABAH_LAT, KAABAH_LNG], { icon: kaabahIcon })
      .addTo(map)
      .bindPopup("Ka'bah, Makkah");

    // True great-circle geodesic Qibla path
    const geodesicPoints = computeGreatCirclePath(
      latitude,
      longitude,
      KAABAH_LAT,
      KAABAH_LNG,
      64
    );
    const line = L.polyline(geodesicPoints, {
      color: "#1b5e20",
      weight: 3,
      dashArray: "8, 5",
      opacity: 0.85,
    });
    line.addTo(map);

    // Distance in km (Haversine)
    const R = 6371;
    const dLat = ((KAABAH_LAT - latitude) * Math.PI) / 180;
    const dLng = ((KAABAH_LNG - longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((latitude * Math.PI) / 180) *
        Math.cos((KAABAH_LAT * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Midpoint popup on the true geodesic curve
    const midpoint = geodesicPoints[Math.floor(geodesicPoints.length / 2)];
    L.popup({ closeButton: false, autoClose: false, closeOnClick: false })
      .setLatLng(midpoint)
      .setContent(
        `<div style="text-align:center;font-size:11px"><strong>${Math.round(distance).toLocaleString("id-ID")} km</strong><br/>${qiblaDirection.toFixed(1)}°</div>`
      )
      .addTo(map);

    map.fitBounds(L.latLngBounds(geodesicPoints), { padding: [40, 40] });

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [latitude, longitude, qiblaDirection]);

  return (
    <div
      ref={mapRef}
      className="w-full h-72 rounded-xl overflow-hidden border border-surface-200"
      style={{ zIndex: 0 }}
      aria-label="Peta arah kiblat menuju Ka'bah"
    />
  );
}
