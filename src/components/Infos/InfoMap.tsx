// Leaflet map component for InfoPage — extracted to reduce InfoPage.tsx size
"use client";

import { useEffect, useRef, useState } from "react";

// ======================== Leaflet Types ========================

type LeafletGlobal = Record<string, unknown> & {
  map: (el: HTMLElement | null, opts: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => LeafletTileLayer;
  marker: (coords: number[], opts: { icon: LeafletIcon }) => LeafletMarker;
  divIcon: (opts: {
    html: string;
    className: string;
    iconSize: number[];
    iconAnchor: number[];
    popupAnchor: number[];
  }) => LeafletIcon;
};

interface LeafletMap {
  setView: (coords: number[], zoom: number) => LeafletMap;
}

interface LeafletTileLayer {
  addTo: (map: LeafletMap) => LeafletTileLayer;
}

interface LeafletMarker {
  addTo: (map: LeafletMap) => LeafletMarker;
  bindPopup: (html: string) => LeafletMarker;
}

interface LeafletIcon {
  html: string;
  className: string;
  iconSize: number[];
  iconAnchor: number[];
  popupAnchor: number[];
}

// ======================== Venue Data ========================

export const VENUE = {
  lat: 50.9914,
  lng: 14.3326,
  name: "Sporthalle Vilémov",
  address: "Vilémov 84",
};

export type Venue = typeof VENUE;

// ======================== Leaflet Loading Helpers ========================

function loadLeafletStyles() {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
  link.crossOrigin = "";
  if (!document.querySelector('[href*="leaflet.css"]')) {
    document.head.appendChild(link);
  }
}

function createLeafletScript(
  venue: typeof VENUE,
  mapEl: HTMLElement | null,
  onLoaded: () => void
) {
  if (document.querySelector('[src*="leaflet.js"]')) {
    const win = window as unknown as { L?: LeafletGlobal };
    if (win.L) onLoaded();
    return;
  }

  const script = document.createElement("script");
  script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
  script.crossOrigin = "";
  script.onload = () => {
    const win = window as unknown as { L?: unknown };
    const L = win.L;
    if (!L || !mapEl) return;
    const leaflet = L as LeafletGlobal;

    const map = leaflet
      .map(mapEl, { zoomControl: true, scrollWheelZoom: true })
      .setView([venue.lat, venue.lng], 14);

    leaflet
      .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      })
      .addTo(map);

    const markerIcon = leaflet.divIcon({
      html: `<svg width="32" height="44" viewBox="0 0 32 44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 28 16 28s16-16 16-28C32 7.163 24.837 0 16 0z" fill="#D97757"/><circle cx="16" cy="16" r="7" fill="white"/><circle cx="16" cy="16" r="4" fill="#D97757"/></svg>`,
      className: "",
      iconSize: [32, 44],
      iconAnchor: [16, 44],
      popupAnchor: [0, -44],
    });

    leaflet
      .marker([venue.lat, venue.lng], { icon: markerIcon })
      .addTo(map)
      .bindPopup(`<strong>${venue.name}</strong><br>${venue.address}`);

    onLoaded();
  };

  document.head.appendChild(script);
}

// ======================== Leaflet Map ========================

export function LeafletMap({ venue }: { venue: typeof VENUE }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (loaded || !mapRef.current || initialized.current) return;
    initialized.current = true;
    loadLeafletStyles();
    createLeafletScript(venue, mapRef.current, () => setLoaded(true));
  }, [loaded, venue]);

  useEffect(() => {
    const win = window as unknown as { L?: LeafletGlobal };
    if (win.L) setLoaded(true);
  }, []);

  return loaded ? (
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
