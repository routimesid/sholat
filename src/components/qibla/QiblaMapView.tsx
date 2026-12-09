import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface QiblaMapViewProps {
  latitude: number;
  longitude: number;
  qiblaDirection: number;
}

// Ka'bah coordinates
const KAABAH_LAT = 21.4225;
const KAABAH_LNG = 39.8262;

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
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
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
      html: `<div style="width:20px;height:20px;background:#111;border:2px solid #d4af37;border-radius:3px;display:flex;align-items:center;justify-content:center;color:#d4af37;font-size:10px;font-weight:bold">🕋</div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      className: "",
    });
    L.marker([KAABAH_LAT, KAABAH_LNG], { icon: kaabahIcon })
      .addTo(map)
      .bindPopup("Ka'bah, Makkah");

    // Qibla line (geodesic approximation via polyline)
    const line = L.polyline(
      [[latitude, longitude], [KAABAH_LAT, KAABAH_LNG]],
      {
        color: "#2563eb",
        weight: 2,
        dashArray: "8, 4",
        opacity: 0.7,
      }
    );
    line.addTo(map);

    // Distance in km
    const R = 6371;
    const dLat = ((KAABAH_LAT - latitude) * Math.PI) / 180;
    const dLng = ((KAABAH_LNG - longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((latitude * Math.PI) / 180) *
        Math.cos((KAABAH_LAT * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Midpoint popup
    const midLat = (latitude + KAABAH_LAT) / 2;
    const midLng = (longitude + KAABAH_LNG) / 2;
    L.popup({ closeButton: false, autoClose: false, closeOnClick: false })
      .setLatLng([midLat, midLng])
      .setContent(
        `<div style="text-align:center;font-size:11px"><strong>${Math.round(distance)} km</strong><br/>${qiblaDirection.toFixed(1)}°</div>`
      )
      .addTo(map);

    // Fit bounds to show both markers
    map.fitBounds(
      L.latLngBounds([latitude, longitude], [KAABAH_LAT, KAABAH_LNG]),
      { padding: [40, 40] }
    );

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
    />
  );
}
