"use client";

import { Camera, ExternalLink, MapPin, PlusCircle, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetMap, type MapSponsorItem, type MapSpotItem } from "@/components/StreetMap";
import { WALL_TYPE_META, type WallType } from "@/lib/constants";

interface CityInfo {
  id: string;
  slug: string;
  name: string;
  centerLat: number;
  centerLng: number;
  defaultZoom: number;
}

export function HomeStreetMapSection({
  cities,
  spots,
  sponsors,
  initialCitySlug,
}: {
  cities: CityInfo[];
  spots: MapSpotItem[];
  sponsors: MapSponsorItem[];
  initialCitySlug: string;
}) {
  const [citySlug, setCitySlug] = useState(initialCitySlug || "all");
  const [showSponsors, setShowSponsors] = useState(true);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(spots[0]?.id ?? null);

  useEffect(() => {
    setCitySlug(initialCitySlug || "all");
  }, [initialCitySlug]);

  const filteredSpots = useMemo(() => {
    return spots.filter((s) => citySlug === "all" || s.city.slug === citySlug);
  }, [spots, citySlug]);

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
  const selectedPost = selectedSpot?.posts[0] ?? null;
  const selectedWallMeta =
    WALL_TYPE_META[(selectedSpot?.wallType as WallType) || "STREET_SIGHTING"] ??
    WALL_TYPE_META.STREET_SIGHTING;

  return (
    <section id="street-map" className="space-y-4">
      {/* Header Bar */}
      <div className="pulse-card-cyan flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/45 bg-[#00E5FF]/10 px-3 py-0.5 font-street text-[10px] font-extrabold uppercase tracking-widest text-[#4DF0FF]">
            <MapPin className="h-3 w-3" />
            Every Wall Has a Story.
          </span>
          <h2 className="mt-1.5 font-graffiti text-2xl text-white sm:text-3xl">
            INTERACTIVE <span className="text-[#FFE600]">STREET MAP</span>
          </h2>
          <p className="mt-1 text-xs text-zinc-300">
            Explore legal walls, live murals, and partner shops right from the front page. Switch
            between Streets, Dark, and Satellite views anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#2B2B38] bg-[#101016] p-1">
            <button
              type="button"
              onClick={() => setCitySlug("all")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                citySlug === "all"
                  ? "bg-[#FFE600] text-[#0D0D10]"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              All ({spots.length})
            </button>
            {cities.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCitySlug(c.slug)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  citySlug === c.slug
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSponsors((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              showSponsors
                ? "border-[#FFE600]/60 bg-[#FFE600]/15 text-[#FFE600]"
                : "border-[#2B2B38] bg-[#101016] text-zinc-400"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Sponsors ({filteredSponsors.length})
          </button>

          <Link
            href={citySlug !== "all" ? `/map?city=${citySlug}` : "/map"}
            className="rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-3 py-1.5 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/25"
          >
            Open Full Map →
          </Link>

          <Link
            href="/submit"
            className="pulse-btn-pink inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold uppercase"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Pin a Wall
          </Link>
        </div>
      </div>

      {/* Interactive Map + Right-Hand Spot Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <StreetMap
            centerLat={centerLat}
            centerLng={centerLng}
            zoom={zoom}
            spots={filteredSpots}
            sponsors={filteredSponsors}
            selectedSpotId={selectedSpot?.id ?? null}
            onSelectSpot={setSelectedSpotId}
            heightClass="h-[460px]"
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          {selectedSpot ? (
            <div className="neon-card overflow-hidden rounded-2xl">
              {selectedPost && (
                <div className="relative h-36 w-full overflow-hidden border-b border-[#2B2B38]">
                  <img
                    src={selectedPost.imageUrl}
                    alt={selectedPost.title}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className="absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase"
                    style={{
                      borderColor: selectedWallMeta.color,
                      backgroundColor: "rgba(13,13,16,0.9)",
                      color: selectedWallMeta.color,
                    }}
                  >
                    {selectedWallMeta.label}
                  </span>
                </div>
              )}

              <div className="space-y-2.5 p-4">
                <div>
                  <h3 className="text-base font-extrabold text-white">{selectedSpot.title}</h3>
                  <p className="text-xs text-zinc-400">
                    {selectedSpot.neighborhood} &bull; {selectedSpot.city.name}
                  </p>
                </div>

                {selectedPost && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-zinc-200">
                      {selectedPost.title}
                    </span>
                    <StarRatingDisplay
                      rating={selectedPost.avgRating}
                      count={selectedSpot.posts.length}
                      size="sm"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={`/spot/${selectedSpot.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#FF008C] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#ff2ca0]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Wall History ({selectedSpot.posts.length}) →
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedSpot.lat},${selectedSpot.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-3 py-2 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/25"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Directions
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="neon-card rounded-2xl p-6 text-center text-xs text-zinc-400">
              No spots found for this filter yet.
            </div>
          )}

          {/* Quick-Pick Mapped Walls List */}
          <div className="neon-card flex-1 rounded-2xl p-4">
            <div className="mb-2.5 flex items-center justify-between text-xs">
              <span className="font-street font-bold uppercase tracking-wider text-[#FFE600]">
                Quick-Jump Spots
              </span>
              <Link
                href={citySlug !== "all" ? `/map?city=${citySlug}` : "/map"}
                className="font-semibold text-[#00E5FF] hover:underline"
              >
                All {filteredSpots.length} →
              </Link>
            </div>
            <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
              {filteredSpots.slice(0, 6).map((s) => {
                const active = s.id === selectedSpot?.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSpotId(s.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? "border-[#FFE600] bg-[#FFE600]/10 text-white"
                        : "border-[#2B2B38] bg-[#12121A] text-zinc-300 hover:border-[#00E5FF]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold">{s.title}</p>
                      <p className="truncate text-[10px] text-zinc-400">
                        {s.neighborhood} &bull; {s.city.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#1D1D2A] px-2 py-0.5 text-[10px] font-bold text-[#FFE600]">
                      {s.posts.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
