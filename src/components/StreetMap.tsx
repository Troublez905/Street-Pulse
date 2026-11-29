"use client";

import { APIProvider, AdvancedMarker, Map, Pin } from "@vis.gl/react-google-maps";
import { Compass, ExternalLink, MapPin, Store } from "lucide-react";
import { useMemo } from "react";
import { WALL_TYPE_META, type WallType } from "@/lib/constants";

export interface MapSpotItem {
  id: string;
  title: string;
  neighborhood: string;
  addressHint: string;
  lat: number;
  lng: number;
  wallType: string;
  locationPrecision: string;
  city: {
    slug: string;
    name: string;
  };
  posts: Array<{
    id: string;
    title: string;
    imageUrl: string;
    avgRating: number;
  }>;
}

export interface MapSponsorItem {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number | null;
  lng: number | null;
  city: {
    slug: string;
    name: string;
  };
}

interface StreetMapProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  spots: MapSpotItem[];
  sponsors?: MapSponsorItem[];
  selectedSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
  heightClass?: string;
}

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

export function StreetMap({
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
  const hasGoogleKey = GOOGLE_MAPS_KEY.trim().length > 0;

  if (hasGoogleKey) {
    return (
      <div className={`relative w-full overflow-hidden rounded-2xl border border-[#2A2A3F] ${heightClass}`}>
        <APIProvider apiKey={GOOGLE_MAPS_KEY}>
          <Map
            defaultCenter={{ lat: centerLat, lng: centerLng }}
            center={{ lat: centerLat, lng: centerLng }}
            defaultZoom={zoom}
            mapId="street-pulse-map"
            gestureHandling="greedy"
            onClick={(e) => {
              if (pickerMode && onPickCoords && e.detail.latLng) {
                onPickCoords({
                  lat: Number(e.detail.latLng.lat.toFixed(6)),
                  lng: Number(e.detail.latLng.lng.toFixed(6)),
                });
              }
            }}
          >
            {spots.map((spot) => {
              const meta =
                WALL_TYPE_META[(spot.wallType as WallType) || "STREET_SIGHTING"] ??
                WALL_TYPE_META.STREET_SIGHTING;
              const isSelected = spot.id === selectedSpotId;
              return (
                <AdvancedMarker
                  key={spot.id}
                  position={{ lat: spot.lat, lng: spot.lng }}
                  onClick={() => onSelectSpot?.(spot.id)}
                >
                  <Pin
                    background={isSelected ? "#FFD400" : meta.color}
                    borderColor="#08080F"
                    glyphColor="#08080F"
                  />
                </AdvancedMarker>
              );
            })}

            {sponsors
              .filter((s) => typeof s.lat === "number" && typeof s.lng === "number")
              .map((s) => (
                <AdvancedMarker
                  key={`sponsor-${s.id}`}
                  position={{ lat: s.lat!, lng: s.lng! }}
                >
                  <Pin background="#FFD400" borderColor="#FF1E8E" glyphColor="#08080F" />
                </AdvancedMarker>
              ))}

            {pickerMode && pickedCoords && (
              <AdvancedMarker position={pickedCoords}>
                <Pin background="#FF1E8E" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
              </AdvancedMarker>
            )}
          </Map>
        </APIProvider>
      </div>
    );
  }

  return (
    <InteractiveCoordinateCanvas
      centerLat={centerLat}
      centerLng={centerLng}
      spots={spots}
      sponsors={sponsors}
      selectedSpotId={selectedSpotId}
      onSelectSpot={onSelectSpot}
      pickerMode={pickerMode}
      pickedCoords={pickedCoords}
      onPickCoords={onPickCoords}
      heightClass={heightClass}
    />
  );
}

/**
 * Interactive dark-urban coordinate map canvas used whenever NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
 * is not configured yet, ensuring pins, city framing, directions, and pin-drop picking work offline.
 */
function InteractiveCoordinateCanvas({
  centerLat,
  centerLng,
  spots,
  sponsors,
  selectedSpotId,
  onSelectSpot,
  pickerMode,
  pickedCoords,
  onPickCoords,
  heightClass,
}: StreetMapProps) {
  const bounds = useMemo(() => {
    const lats = spots.map((s) => s.lat);
    const lngs = spots.map((s) => s.lng);
    if (pickedCoords) {
      lats.push(pickedCoords.lat);
      lngs.push(pickedCoords.lng);
    }
    lats.push(centerLat);
    lngs.push(centerLng);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latSpan = Math.max(maxLat - minLat, 0.045);
    const lngSpan = Math.max(maxLng - minLng, 0.065);
    const padLat = latSpan * 0.22;
    const padLng = lngSpan * 0.22;

    return {
      minLat: minLat - padLat,
      maxLat: maxLat + padLat,
      minLng: minLng - padLng,
      maxLng: maxLng + padLng,
    };
  }, [spots, pickedCoords, centerLat, centerLng]);

  function project(lat: number, lng: number) {
    const xPct = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
    const yPct = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 100;
    return {
      x: Math.min(Math.max(xPct, 6), 94),
      y: Math.min(Math.max(yPct, 10), 90),
    };
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!pickerMode || !onPickCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const lng = bounds.minLng + relX * (bounds.maxLng - bounds.minLng);
    const lat = bounds.maxLat - relY * (bounds.maxLat - bounds.minLat);
    onPickCoords({
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
    });
  }

  return (
    <div
      onClick={handleCanvasClick}
      className={`relative w-full select-none overflow-hidden rounded-2xl border border-[#2A2A3F] bg-[#0A0B14] ${
        pickerMode ? "cursor-crosshair" : ""
      } ${heightClass}`}
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(0, 229, 255, 0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 30, 142, 0.06) 1px, transparent 1px),
          radial-gradient(circle at 50% 45%, rgba(255, 30, 142, 0.12), transparent 60%)
        `,
        backgroundSize: "48px 48px, 48px 48px, 100% 100%",
      }}
    >
      {/* Top Banner Status */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/50 bg-[#08080F]/90 px-3 py-1 text-xs font-semibold text-[#4DF0FF] backdrop-blur">
          <Compass className="h-3.5 w-3.5" />
          Interactive Coordinate Map
        </span>
        {pickerMode ? (
          <span className="rounded-full border border-[#FF1E8E]/60 bg-[#FF1E8E]/20 px-3 py-1 text-xs font-semibold text-white">
            Click anywhere on the map to drop wall pin
          </span>
        ) : (
          <span className="rounded-full border border-white/10 bg-[#08080F]/85 px-3 py-1 text-[11px] text-zinc-400">
            Add <code className="text-[#FFD400]">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in{" "}
            <code>.env</code> for live Google Maps tiles
          </span>
        )}
      </div>

      {/* Decorative City Grid Arteries */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        preserveAspectRatio="none"
        viewBox="0 0 1000 600"
      >
        <path d="M0 180 Q320 220 620 150 T1000 210" stroke="#00E5FF" strokeWidth="2" fill="none" />
        <path d="M0 410 Q380 350 700 440 T1000 390" stroke="#FF1E8E" strokeWidth="2" fill="none" />
        <path d="M240 0 Q290 290 210 600" stroke="#FFD400" strokeWidth="1.5" strokeDasharray="8 8" fill="none" />
        <path d="M680 0 Q640 310 720 600" stroke="#A855F7" strokeWidth="1.5" strokeDasharray="8 8" fill="none" />
      </svg>

      {/* Sponsor Store Pins */}
      {sponsors
        ?.filter((s) => typeof s.lat === "number" && typeof s.lng === "number")
        .map((s) => {
          const pos = project(s.lat!, s.lng!);
          return (
            <div
              key={`sponsor-${s.id}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              title={`${s.name} — ${s.address}`}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            >
              <div className="flex items-center gap-1 rounded-full border border-[#FFD400] bg-[#161624]/95 px-2 py-1 text-[10px] font-bold text-[#FFD400] shadow-lg">
                <Store className="h-3 w-3" />
                <span className="hidden sm:inline">{s.name}</span>
              </div>
            </div>
          );
        })}

      {/* Wall / Art Spot Pins */}
      {spots.map((spot) => {
        const pos = project(spot.lat, spot.lng);
        const meta =
          WALL_TYPE_META[(spot.wallType as WallType) || "STREET_SIGHTING"] ??
          WALL_TYPE_META.STREET_SIGHTING;
        const isSelected = spot.id === selectedSpotId;
        return (
          <button
            key={spot.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSpot?.(spot.id);
            }}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className={`group absolute z-20 -translate-x-1/2 -translate-y-full transition hover:z-30 hover:scale-110 ${
              isSelected ? "z-30 scale-115" : ""
            }`}
            title={`${spot.title} (${spot.city.name})`}
          >
            <div
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-xl ${
                isSelected
                  ? "border-white bg-[#FFD400] text-[#08080F]"
                  : "border-[#08080F] bg-[#141422]/95 text-white"
              }`}
              style={!isSelected ? { boxShadow: `0 0 14px ${meta.color}66` } : undefined}
            >
              <MapPin className="h-3.5 w-3.5" style={{ color: isSelected ? "#08080F" : meta.color }} />
              <span className="max-w-[130px] truncate">{spot.title}</span>
              <span className="rounded bg-black/30 px-1 text-[10px]">{spot.posts.length}</span>
            </div>
          </button>
        );
      })}

      {/* Picked Pin in Submit Mode */}
      {pickerMode && pickedCoords && (
        <div
          style={{
            left: `${project(pickedCoords.lat, pickedCoords.lng).x}%`,
            top: `${project(pickedCoords.lat, pickedCoords.lng).y}%`,
          }}
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full"
        >
          <div className="flex items-center gap-1 rounded-full border-2 border-white bg-[#FF1E8E] px-3 py-1 text-xs font-extrabold text-white shadow-[0_0_20px_#FF1E8E]">
            <MapPin className="h-4 w-4" />
            New Pin ({pickedCoords.lat.toFixed(4)}, {pickedCoords.lng.toFixed(4)})
          </div>
        </div>
      )}

      {/* Open Google Maps External Link */}
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${centerLat},${centerLng}`}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-lg border border-[#2A2A3F] bg-[#08080F]/90 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF]"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Open Area in Google Maps
      </a>
    </div>
  );
}
