"use client";

import { Camera, ExternalLink, MapPin, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetMap, type MapSponsorItem, type MapSpotItem } from "@/components/StreetMap";
import { WALL_TYPE_META, type WallType } from "@/lib/constants";

const CITY_MAP_BANNERS: Record<string, string> = {
  hamilton: "/brand/cities/hamilton-james.webp",
  toronto: "/brand/cities/toronto-alley.webp",
  "niagara-falls": "/brand/cities/niagara-falls.webp",
};

interface CityInfo {
  id: string;
  slug: string;
  name: string;
  centerLat: number;
  centerLng: number;
  defaultZoom: number;
}

export function MapExplorer({
  cities,
  spots,
  sponsors,
  initialCitySlug,
  initialSpotId,
}: {
  cities: CityInfo[];
  spots: MapSpotItem[];
  sponsors: MapSponsorItem[];
  initialCitySlug: string;
  initialSpotId: string | null;
}) {
  const router = useRouter();
  const [citySlug, setCitySlug] = useState(initialCitySlug || "all");
  const [wallType, setWallType] = useState("ALL");
  const [showSponsors, setShowSponsors] = useState(true);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(
    initialSpotId || spots[0]?.id || null
  );

  const filteredSpots = useMemo(() => {
    return spots.filter((s) => {
      if (citySlug !== "all" && s.city.slug !== citySlug) return false;
      if (wallType !== "ALL" && s.wallType !== wallType) return false;
      return true;
    });
  }, [spots, citySlug, wallType]);

  const filteredSponsors = useMemo(() => {
    if (!showSponsors) return [];
    return sponsors.filter((sp) => citySlug === "all" || sp.city.slug === citySlug);
  }, [sponsors, citySlug, showSponsors]);

  const activeCity = cities.find((c) => c.slug === citySlug);
  const centerLat = activeCity?.centerLat ?? 43.35;
  const centerLng = activeCity?.centerLng ?? -79.45;
  const zoom = activeCity?.defaultZoom ?? 9;

  const selectedSpot =
    filteredSpots.find((s) => s.id === selectedSpotId) || filteredSpots[0] || null;

  function handleCitySelect(nextSlug: string) {
    setCitySlug(nextSlug);
    const nextSpot = spots.find((s) => nextSlug === "all" || s.city.slug === nextSlug);
    setSelectedSpotId(nextSpot?.id ?? null);
    router.replace(nextSlug === "all" ? "/map" : `/map?city=${nextSlug}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
            Every Wall Has a Story.
          </span>
          <h1 className="mt-1.5 font-graffiti text-2xl text-white sm:text-3xl">
            STREET ART &amp; WALL MAP
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Discover mapped graffiti pieces, legal walls, sponsor shops, and upload your own street
            shots.
          </p>
        </div>

        <Link
          href="/submit"
          className="pulse-btn-pink inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
        >
          <MapPin className="h-4 w-4" />
          Pin a New Spot
        </Link>
      </div>

      {/* 3-Card Visual City Quick-Jump Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        {cities.map((c) => {
          const active = citySlug === c.slug;
          const bannerSrc = CITY_MAP_BANNERS[c.slug] || "/brand/cities/hamilton-james.webp";
          const citySpotCount = spots.filter((s) => s.city.slug === c.slug).length;
          return (
            <button
              key={`jump-${c.id}`}
              type="button"
              onClick={() => handleCitySelect(active ? "all" : c.slug)}
              className={`group relative h-24 overflow-hidden rounded-2xl border text-left transition ${
                active
                  ? "border-[#FFE600] shadow-[0_0_20px_rgba(255,230,0,0.3)]"
                  : "border-[#2B2B38] hover:border-[#00E5FF]"
              }`}
            >
              <img
                src={bannerSrc}
                alt={`${c.name} Street Map`}
                className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-300 group-hover:scale-105 group-hover:opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/92 via-[#0D0D10]/65 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-graffiti text-base text-white">{c.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-street text-[10px] font-bold uppercase ${
                      active ? "bg-[#FFE600] text-[#0D0D10]" : "bg-[#14141C]/90 text-[#4DF0FF]"
                    }`}
                  >
                    {active ? "Active" : "Jump →"}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-zinc-300">
                  {citySpotCount} mapped walls &amp; pins
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="pulse-card-pink flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCitySelect("all")}
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              citySlug === "all"
                ? "bg-[#FFE600] text-[#0D0D10]"
                : "bg-[#1A1A26] text-zinc-300 hover:text-white"
            }`}
          >
            All Cities ({spots.length})
          </button>
          {cities.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCitySelect(c.slug)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                citySlug === c.slug
                  ? "bg-[#FFE600] text-[#0D0D10]"
                  : "bg-[#1A1A26] text-zinc-300 hover:text-white"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={wallType}
            onChange={(e) => setWallType(e.target.value)}
            className="rounded-lg border border-[#2B2B38] bg-[#171722] px-3 py-1.5 text-xs font-semibold text-white outline-none"
          >
            <option value="ALL">All Wall Types</option>
            {Object.entries(WALL_TYPE_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowSponsors((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              showSponsors
                ? "border-[#FFE600]/60 bg-[#FFE600]/15 text-[#FFE600]"
                : "border-[#2B2B38] bg-[#171722] text-zinc-400"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Sponsor Shops
          </button>
        </div>
      </div>

      {/* Map + Selected Spot Drawer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <StreetMap
            centerLat={centerLat}
            centerLng={centerLng}
            zoom={zoom}
            spots={filteredSpots}
            sponsors={filteredSponsors}
            selectedSpotId={selectedSpot?.id ?? null}
            onSelectSpot={setSelectedSpotId}
            heightClass="h-[520px]"
          />

          {/* Map Legend Bar */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#2B2B38] bg-[#121219] px-4 py-2.5 text-xs">
            <span className="font-graffiti text-[11px] text-[#FFE600]">MAP LEGEND:</span>
            {Object.entries(WALL_TYPE_META).map(([key, meta]) => (
              <span key={key} className="inline-flex items-center gap-1.5 text-zinc-300">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                {meta.label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-[#FFE600]">
              <Store className="h-3.5 w-3.5" />
              Sponsor Shop
            </span>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          {selectedSpot ? (
            <div className="pulse-card-gold rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#1C1C2A] px-2.5 py-0.5 text-[11px] font-bold text-[#00E5FF]">
                  {WALL_TYPE_META[(selectedSpot.wallType as WallType) || "STREET_SIGHTING"]?.label}
                </span>
                <span className="text-xs text-zinc-400">{selectedSpot.city.name}</span>
              </div>

              <h2 className="mt-2 text-lg font-extrabold text-white">{selectedSpot.title}</h2>
              <p className="text-xs text-zinc-400">
                {selectedSpot.neighborhood}
                {selectedSpot.addressHint ? ` • ${selectedSpot.addressHint}` : ""}
              </p>

              <div className="mt-4 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Pieces &amp; Photos Here ({selectedSpot.posts.length})
                </p>
                {selectedSpot.posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/post/${post.id}`}
                    className="flex items-center gap-3 rounded-xl border border-[#2B2B38] bg-[#121219] p-2 hover:border-[#FF008C]"
                  >
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="h-14 w-20 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-white">{post.title}</p>
                      <div className="mt-1">
                        <StarRatingDisplay rating={post.avgRating} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedSpot.lat},${selectedSpot.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-extrabold uppercase text-[#0D0D10]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Directions in Google Maps
                </a>
                <Link
                  href={`/spot/${selectedSpot.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FFE600]/60 bg-[#FFE600]/10 px-4 py-2 text-xs font-bold text-[#FFE600] hover:bg-[#FFE600]/20"
                >
                  Wall History &amp; Buffed Archive →
                </Link>
                <Link
                  href={`/submit?spotId=${selectedSpot.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FF008C] bg-[#FF008C]/15 px-4 py-2 text-xs font-bold text-[#FF6BB5]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Upload Your Shot of This Wall
                </Link>
              </div>
            </div>
          ) : (
            <div className="neon-card rounded-2xl p-6 text-center text-sm text-zinc-400">
              Select a pin on the map to inspect the wall, pieces, and directions.
            </div>
          )}

          <div className="neon-card max-h-60 overflow-y-auto rounded-2xl p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              All Mapped Spots ({filteredSpots.length})
            </p>
            <div className="space-y-1.5">
              {filteredSpots.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSelectedSpotId(sp.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                    sp.id === selectedSpot?.id
                      ? "bg-[#FF008C]/20 font-bold text-white"
                      : "bg-[#13131C] text-zinc-300 hover:bg-[#1C1C2A]"
                  }`}
                >
                  <span className="truncate">{sp.title}</span>
                  <span className="ml-2 shrink-0 text-[11px] text-zinc-400">
                    {sp.city.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
