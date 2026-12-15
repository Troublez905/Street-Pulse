"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Compass, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  SPONSOR_CATEGORY_LABELS,
  WALL_TYPE_META,
  type SponsorCategory,
  type WallType,
} from "@/lib/constants";
import type { StreetMapProps } from "./StreetMap";

type TileStyleKey = "streets" | "dark" | "satellite";

const TILE_LAYERS: Record<
  TileStyleKey,
  { label: string; url: string; attribution: string; maxZoom: number }
> = {
  streets: {
    label: "Streets",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  dark: {
    label: "Dark",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 20,
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function LeafletStreetMap({
  centerLat,
  centerLng,
  zoom = 12,
  spots,
  sponsors = [],
  selectedSpotId,
  onSelectSpot,
  pickerMode = false,
  pickedCoords,
  onPickCoords,
  heightClass = "h-[520px]",
}: StreetMapProps) {
  const [tileStyle, setTileStyle] = useState<TileStyleKey>("streets");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const spotLayerRef = useRef<L.LayerGroup | null>(null);
  const sponsorLayerRef = useRef<L.LayerGroup | null>(null);
  const pickedLayerRef = useRef<L.LayerGroup | null>(null);

  const onSelectSpotRef = useRef(onSelectSpot);
  onSelectSpotRef.current = onSelectSpot;

  const pickerModeRef = useRef(pickerMode);
  pickerModeRef.current = pickerMode;

  const onPickCoordsRef = useRef(onPickCoords);
  onPickCoordsRef.current = onPickCoords;

  // Initialize Leaflet map once on mount and tear down cleanly on unmount.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [centerLat, centerLng],
      zoom,
      zoomControl: true,
    });

    const initialLayerCfg = TILE_LAYERS.streets;
    const tileLayer = L.tileLayer(initialLayerCfg.url, {
      attribution: initialLayerCfg.attribution,
      maxZoom: initialLayerCfg.maxZoom,
    }).addTo(map);

    const sponsorLayer = L.layerGroup().addTo(map);
    const spotLayer = L.layerGroup().addTo(map);
    const pickedLayer = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (pickerModeRef.current && onPickCoordsRef.current) {
        onPickCoordsRef.current({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      }
    });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    sponsorLayerRef.current = sponsorLayer;
    spotLayerRef.current = spotLayer;
    pickedLayerRef.current = pickedLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      sponsorLayerRef.current = null;
      spotLayerRef.current = null;
      pickedLayerRef.current = null;
    };
    // Intentionally run once on mount; dynamic view and layer updates run in dedicated effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map center & zoom when city changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([centerLat, centerLng], zoom, { animate: true });
  }, [centerLat, centerLng, zoom]);

  // Swap tile layer when user switches Dark / Streets / Satellite.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [tileStyle]);

  // Render Wall / Art Spot markers.
  useEffect(() => {
    const layer = spotLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const spot of spots) {
      const meta =
        WALL_TYPE_META[(spot.wallType as WallType) || "STREET_SIGHTING"] ??
        WALL_TYPE_META.STREET_SIGHTING;
      const isSelected = spot.id === selectedSpotId;
      const safeTitle = escapeHtml(spot.title);
      const safeNeighborhood = escapeHtml(spot.neighborhood);
      const safeCity = escapeHtml(spot.city.name);
      const safeLabel = escapeHtml(meta.label);

      const icon = L.divIcon({
        className: "sp-div-icon",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `
          <div style="transform:translate(-50%,-100%);display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:9999px;border:2px solid ${
            isSelected ? "#FFFFFF" : meta.color
          };background:${isSelected ? "#FFE600" : "rgba(16,16,24,0.95)"};color:${
          isSelected ? "#0D0D10" : "#F5F5F5"
        };font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 0 14px ${
          isSelected ? "rgba(255,230,0,0.65)" : `${meta.color}66`
        };cursor:pointer;">
            <span style="width:8px;height:8px;border-radius:9999px;background:${
              isSelected ? "#0D0D10" : meta.color
            };display:inline-block;flex-shrink:0;"></span>
            <span style="max-width:125px;overflow:hidden;text-overflow:ellipsis;">${safeTitle}</span>
            <span style="background:${
              isSelected ? "rgba(13,13,16,0.16)" : "rgba(255,255,255,0.12)"
            };padding:0 5px;border-radius:6px;font-size:10px;">${spot.posts.length}</span>
          </div>
        `,
      });

      const marker = L.marker([spot.lat, spot.lng], {
        icon,
        zIndexOffset: isSelected ? 500 : 100,
      });

      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`;
      marker.bindPopup(
        `
        <div style="min-width:190px;font-family:system-ui,sans-serif;">
          <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:${meta.color};">${safeLabel}</div>
          <div style="margin-top:2px;font-size:13px;font-weight:800;color:#FFFFFF;">${safeTitle}</div>
          <div style="margin-top:2px;font-size:11px;color:#A1A1AA;">${safeNeighborhood} &bull; ${safeCity}</div>
          <div style="margin-top:6px;font-size:11px;color:#FFE600;font-weight:700;">${spot.posts.length} logged piece${spot.posts.length === 1 ? "" : "s"}</div>
          <a href="${directionsUrl}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:8px;padding:5px 10px;border-radius:8px;background:#00E5FF;color:#0D0D10;font-size:11px;font-weight:800;text-decoration:none;">Directions in Google Maps &rarr;</a>
        </div>
        `,
        { offset: [0, -24] }
      );

      marker.on("click", () => {
        onSelectSpotRef.current?.(spot.id);
      });

      marker.addTo(layer);
    }
  }, [spots, selectedSpotId]);

  // Render Sponsor Store markers.
  useEffect(() => {
    const layer = sponsorLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const s of sponsors) {
      if (typeof s.lat !== "number" || typeof s.lng !== "number") continue;
      const safeName = escapeHtml(s.name);
      const safeAddr = escapeHtml(s.address);
      const categoryLabel = escapeHtml(
        SPONSOR_CATEGORY_LABELS[s.category as SponsorCategory] ?? s.category
      );
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;

      const icon = L.divIcon({
        className: "sp-div-icon",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `
          <div style="transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:9999px;border:1.5px solid #FFE600;background:rgba(20,20,30,0.95);color:#FFE600;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,0.55);cursor:pointer;">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:9999px;background:#FFE600;color:#0D0D10;font-size:9px;font-weight:900;">S</span>
            <span>${safeName}</span>
          </div>
        `,
      });

      const marker = L.marker([s.lat, s.lng], { icon, zIndexOffset: 50 });
      marker.bindPopup(
        `
        <div style="min-width:190px;font-family:system-ui,sans-serif;">
          <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#FFE600;">Sponsor Partner &bull; ${categoryLabel}</div>
          <div style="margin-top:2px;font-size:13px;font-weight:800;color:#FFFFFF;">${safeName}</div>
          <div style="margin-top:2px;font-size:11px;color:#A1A1AA;">${safeAddr}</div>
          <a href="${directionsUrl}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:8px;padding:5px 10px;border-radius:8px;background:#FFE600;color:#0D0D10;font-size:11px;font-weight:800;text-decoration:none;">Visit Store Directions &rarr;</a>
        </div>
        `
      );
      marker.on("click", () => {
        const payload = JSON.stringify({ sponsorId: s.id, event: "CLICK" });
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon(
            "/api/sponsors/track",
            new Blob([payload], { type: "application/json" })
          );
        } else {
          void fetch("/api/sponsors/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
          }).catch(() => undefined);
        }
      });
      marker.addTo(layer);
    }
  }, [sponsors]);

  // Render picked pin in Submit Post mode.
  useEffect(() => {
    const layer = pickedLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (!pickerMode || !pickedCoords) return;

    const icon = L.divIcon({
      className: "sp-div-icon",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: `
        <div style="transform:translate(-50%,-100%);display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:9999px;border:2px solid #FFFFFF;background:#FF008C;color:#FFFFFF;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 0 20px #FF008C;">
          <span>New Pin (${pickedCoords.lat.toFixed(4)}, ${pickedCoords.lng.toFixed(4)})</span>
        </div>
      `,
    });

    L.marker([pickedCoords.lat, pickedCoords.lng], { icon, zIndexOffset: 900 }).addTo(layer);
  }, [pickerMode, pickedCoords]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#2B2B38] bg-[#0A0B14] ${
        pickerMode ? "sp-map-picker" : ""
      } ${heightClass}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Top Left Mode Indicator */}
      <div className="pointer-events-none absolute left-12 top-3 z-[400] flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/50 bg-[#0D0D10]/90 px-3 py-1 text-xs font-semibold text-[#4DF0FF] backdrop-blur">
          <Compass className="h-3.5 w-3.5" />
          Live Street Map
        </span>
        {pickerMode && (
          <span className="rounded-full border border-[#FF008C]/60 bg-[#FF008C]/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            Click anywhere on map to drop wall pin
          </span>
        )}
      </div>

      {/* Top Right Tile Layer Switcher */}
      <div className="absolute right-3 top-3 z-[400] inline-flex rounded-xl border border-[#2B2B38] bg-[#0D0D10]/90 p-1 backdrop-blur">
        {(Object.keys(TILE_LAYERS) as TileStyleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTileStyle(key)}
            className={`font-street rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition ${
              tileStyle === key
                ? "bg-[#FF008C] text-white"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            {TILE_LAYERS[key].label}
          </button>
        ))}
      </div>

      {/* Bottom Right External Google Maps Link */}
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${centerLat},${centerLng}`}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-7 right-3 z-[400] inline-flex items-center gap-1.5 rounded-lg border border-[#2B2B38] bg-[#0D0D10]/90 px-3 py-1.5 text-xs font-semibold text-zinc-200 backdrop-blur hover:border-[#00E5FF] hover:text-[#00E5FF]"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Open Area in Google Maps
      </a>
    </div>
  );
}

export default LeafletStreetMap;
