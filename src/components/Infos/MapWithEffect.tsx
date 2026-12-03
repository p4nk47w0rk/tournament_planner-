"use client";

import { useState, useRef, useEffect } from "react";

const VENUE = {
  lat: 50.9914,
  lng: 14.3326,
  name: "Sporthalle Vilémov",
  address: "Vilémov 84",
};

function loadLeafletCSS() {
  if (document.querySelector('[href*="leaflet.css"]')) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
  link.crossOrigin = "";
  document.head.appendChild(link);
}

function loadLeafletJS(onReady: () => void) {
  const win = window as unknown as Record<string, unknown>;
  if (win.L) {
    onReady();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
  script.crossOrigin = "";
  script.onload = onReady;
  document.head.appendChild(script);
}

export default function MapWithEffect() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [leafletReady, setLeafletReady] = useState(false);
  const initialized = useRef(false);

  if (typeof window !== "undefined" && !leafletReady) {
    loadLeafletCSS();
    loadLeafletJS(() => setLeafletReady(true));
  }

  useEffect(() => {
    if (!mapRef.current || initialized.current || !leafletReady) return;
    initialized.current = true;

    const win = window as unknown as Record<string, unknown>;
    const L = win["L"];
    if (!L) return;

    const leaflet = L as Record<string, unknown>;

    const map = (
      leaflet as {
        map: (
          el: HTMLDivElement,
          opts: Record<string, unknown>
        ) => {
          setView: (
            lat: number,
            lng: number
          ) => { addTo: (t: unknown) => unknown };
        };
      }
    ).map(mapRef.current, { zoomControl: true, scrollWheelZoom: true });
    map.setView(VENUE.lat, VENUE.lng);

    const tiles = (
      leaflet as {
        tileLayer: (
          url: string,
          opts: Record<string, unknown>
        ) => { addTo: (t: unknown) => unknown };
      }
    ).tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });
    tiles.addTo(map);

    const markerIcon = (
      leaflet as { divIcon: (opts: Record<string, unknown>) => unknown }
    ).divIcon({
      html: `<svg width="32" height="44" viewBox="0 0 32 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 28 16 28s16-16 16-28C32 7.163 24.837 0 16 0z" fill="#D97757"/>
        <circle cx="16" cy="16" r="7" fill="white"/>
        <circle cx="16" cy="16" r="4" fill="#D97757"/>
      </svg>`,
      className: "",
      iconSize: [32, 44],
      iconAnchor: [16, 44],
      popupAnchor: [0, -44],
    });

    const marker = (
      leaflet as {
        marker: (
          latlng: [number, number],
          opts: { icon: unknown }
        ) => {
          addTo: (t: unknown) => { bindPopup: (html: string) => unknown };
        };
      }
    ).marker([VENUE.lat, VENUE.lng], { icon: markerIcon });
    marker
      .addTo(map)
      .bindPopup(`<strong>${VENUE.name}</strong><br>${VENUE.address}`);
  }, [leafletReady]);

  return leafletReady ? (
    <div
      ref={mapRef}
      className="w-full h-[280px] rounded-xl overflow-hidden border border-slate-hairline dark:border-slate-hairline"
    />
  ) : (
    <div className="w-full h-[280px] rounded-xl border border-slate-hairline dark:border-slate-hairline flex items-center justify-center bg-muted dark:bg-muted">
      <div className="animate-pulse text-slate-stone text-sm">
        Karte wird geladen...
      </div>
    </div>
  );
}
