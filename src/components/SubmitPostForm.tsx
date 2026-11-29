"use client";

import { Camera, MapPin, UploadCloud } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StreetMap, type MapSpotItem } from "@/components/StreetMap";
import {
  GRAFFITI_STYLES,
  LOCATION_PRECISIONS,
  POST_TYPES,
  WALL_TYPE_META,
  type PostType,
} from "@/lib/constants";

interface CityOption {
  id: string;
  slug: string;
  name: string;
  centerLat: number;
  centerLng: number;
}

interface ArtistOption {
  id: string;
  handle: string;
  displayName: string;
}

export function SubmitPostForm({
  cities,
  spots,
  artists,
  initialSpotId,
  initialCityId,
}: {
  cities: CityOption[];
  spots: MapSpotItem[];
  artists: ArtistOption[];
  initialSpotId?: string;
  initialCityId?: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();

  const defaultPostType: PostType =
    session?.user?.role === "PHOTOGRAPHER" ? "PHOTOGRAPH" : "ARTIST_PIECE";

  const [postType, setPostType] = useState<PostType>(defaultPostType);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cityId, setCityId] = useState(
    initialCityId || session?.user?.homeCityId || cities[0]?.id || ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(["Mural"]);
  const [creditedArtistId, setCreditedArtistId] = useState("");
  const [creditedArtistName, setCreditedArtistName] = useState("");

  const [spotMode, setSpotMode] = useState<"existing" | "new">(
    initialSpotId ? "existing" : "new"
  );
  const [spotId, setSpotId] = useState(initialSpotId || "");
  const [spotTitle, setSpotTitle] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [addressHint, setAddressHint] = useState("");
  const [wallType, setWallType] = useState("STREET_SIGHTING");
  const [locationPrecision, setLocationPrecision] = useState("EXACT");

  const activeCity = cities.find((c) => c.id === cityId) ?? cities[0];
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(
    activeCity ? { lat: activeCity.centerLat, lng: activeCity.centerLng } : null
  );

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const citySpots = spots.filter((s) => s.city.slug === activeCity?.slug);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 5)
    );
  }

  function handleCityChange(nextCityId: string) {
    setCityId(nextCityId);
    const nextCity = cities.find((c) => c.id === nextCityId);
    if (nextCity) {
      setPickedCoords({ lat: nextCity.centerLat, lng: nextCity.centerLng });
    }
    setSpotId("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    if (!imageFile) {
      setError("Please select a photo or artwork image to upload.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("image", imageFile);
      form.append("title", title);
      form.append("description", description);
      form.append("postType", postType);
      form.append("cityId", cityId);
      form.append("styleTags", JSON.stringify(selectedTags));

      if (postType === "PHOTOGRAPH") {
        if (creditedArtistId) form.append("creditedArtistId", creditedArtistId);
        if (creditedArtistName) form.append("creditedArtistName", creditedArtistName);
      }

      if (postType !== "ARTIST_GRAPHIC") {
        if (spotMode === "existing") {
          if (!spotId) {
            setError("Select an existing wall spot or switch to Drop New Pin.");
            setSubmitting(false);
            return;
          }
          form.append("spotId", spotId);
        } else {
          if (!spotTitle.trim() || !neighborhood.trim() || !pickedCoords) {
            setError("Enter a wall name, neighborhood, and click the map to place the pin.");
            setSubmitting(false);
            return;
          }
          form.append(
            "newSpot",
            JSON.stringify({
              title: spotTitle,
              neighborhood,
              addressHint,
              lat: pickedCoords.lat,
              lng: pickedCoords.lng,
              wallType,
              locationPrecision,
            })
          );
        }
      }

      const res = await fetch("/api/posts", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      router.push(`/post/${data.post.id}`);
      router.refresh();
    } catch {
      setError("Unexpected upload error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="neon-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <h1 className="font-graffiti text-2xl text-white">Drop a Street Piece</h1>
        <p className="mt-2 text-sm text-zinc-300">
          Sign in with Google or a demo account to upload graffiti pieces, digital graphics, or
          street photography and pin locations on the map.
        </p>
        <Link
          href="/auth/signin"
          className="mt-5 inline-block rounded-xl bg-[#FF1E8E] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white"
        >
          Sign In to Post
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-graffiti text-2xl text-white sm:text-3xl">
          Drop Artwork or Street Photo
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Share your piece or street capture, tag the style, and pin its location so others can visit
          and rate it.
        </p>
      </div>

      {/* Post Type */}
      <div className="neon-card rounded-2xl p-5">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          1. Submission Type
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {POST_TYPES.map((type) => {
            const label =
              type === "ARTIST_PIECE"
                ? "Graffiti Wall Piece"
                : type === "PHOTOGRAPH"
                ? "Street Art Photograph"
                : "Digital Graphic / Sketch";
            const desc =
              type === "ARTIST_PIECE"
                ? "Painted mural, burner, or throw-up (mapped)"
                : type === "PHOTOGRAPH"
                ? "Camera capture of street art (mapped + artist credit)"
                : "Blackbook vector, sticker pack, or concept art";
            return (
              <button
                key={type}
                type="button"
                onClick={() => setPostType(type)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  postType === type
                    ? "border-[#FF1E8E] bg-[#FF1E8E]/15 text-white"
                    : "border-[#2A2A3F] bg-[#12121D] text-zinc-300 hover:border-zinc-500"
                }`}
              >
                <p className="text-sm font-bold">{label}</p>
                <p className="mt-1 text-xs text-zinc-400">{desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Image Upload + Details */}
      <div className="neon-card grid gap-6 rounded-2xl p-5 md:grid-cols-2">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            2. Upload Photo / Artwork (EXIF GPS stripped automatically)
          </label>
          <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#2A2A3F] bg-[#0D0D17] p-6 text-center hover:border-[#00E5FF]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-60 rounded-xl object-contain"
              />
            ) : (
              <>
                <UploadCloud className="h-10 w-10 text-[#00E5FF]" />
                <p className="mt-2 text-sm font-semibold text-white">
                  Click to choose JPG, PNG, or WebP (max 10MB)
                </p>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setImageFile(file);
                if (file) {
                  setPreviewUrl(URL.createObjectURL(file));
                }
              }}
            />
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Piece / Photo Title
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. James North Chrome Wildstyle"
              className="mt-1.5 w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF1E8E]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              City
            </label>
            <select
              value={cityId}
              onChange={(e) => handleCityChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF1E8E]"
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Story / Notes
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paint colors used, camera lens, lighting conditions, or wall history..."
              className="mt-1.5 w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2 text-sm text-white outline-none focus:border-[#FF1E8E]"
            />
          </div>
        </div>
      </div>

      {/* Style Tags + Photographer Artist Credit */}
      <div className="neon-card space-y-4 rounded-2xl p-5">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Style Tags (up to 5)
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {GRAFFITI_STYLES.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    active
                      ? "bg-[#FF1E8E] text-white"
                      : "border border-[#2A2A3F] bg-[#141422] text-zinc-300"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </div>

        {postType === "PHOTOGRAPH" && (
          <div className="grid gap-4 border-t border-[#26263A] pt-4 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
                <Camera className="h-3.5 w-3.5" />
                Credit Registered Artist (optional)
              </label>
              <select
                value={creditedArtistId}
                onChange={(e) => setCreditedArtistId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-sm text-white"
              >
                <option value="">-- Select Artist Profile --</option>
                {artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.displayName} (@{a.handle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Or Unlisted Artist Name
              </label>
              <input
                type="text"
                value={creditedArtistName}
                onChange={(e) => setCreditedArtistName(e.target.value)}
                placeholder="e.g. Unknown Local Crew"
                className="mt-1.5 w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Location Map Picker (for Wall Pieces & Photographs) */}
      {postType !== "ARTIST_GRAPHIC" && (
        <div className="neon-card space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wider text-[#FFD400]">
              <MapPin className="h-4 w-4" />
              3. Map Wall Location
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSpotMode("new")}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  spotMode === "new"
                    ? "bg-[#FFD400] text-[#08080F]"
                    : "bg-[#171726] text-zinc-300"
                }`}
              >
                Drop New Pin
              </button>
              <button
                type="button"
                onClick={() => setSpotMode("existing")}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  spotMode === "existing"
                    ? "bg-[#FFD400] text-[#08080F]"
                    : "bg-[#171726] text-zinc-300"
                }`}
              >
                Pick Existing Wall ({citySpots.length})
              </button>
            </div>
          </div>

          {spotMode === "existing" ? (
            <select
              value={spotId}
              onChange={(e) => setSpotId(e.target.value)}
              className="w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="">-- Choose a Mapped Wall in {activeCity?.name} --</option>
              {citySpots.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.title} ({sp.neighborhood})
                </option>
              ))}
            </select>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={spotTitle}
                  onChange={(e) => setSpotTitle(e.target.value)}
                  placeholder="Wall / Spot Name (e.g. James N Alley)"
                  className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Neighborhood (e.g. Beasley / Queen West)"
                  className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={addressHint}
                  onChange={(e) => setAddressHint(e.target.value)}
                  placeholder="Cross streets or address hint"
                  className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2 text-sm text-white"
                />
                <div className="flex gap-2">
                  <select
                    value={wallType}
                    onChange={(e) => setWallType(e.target.value)}
                    className="flex-1 rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
                  >
                    {Object.entries(WALL_TYPE_META).map(([k, m]) => (
                      <option key={k} value={k}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={locationPrecision}
                    onChange={(e) => setLocationPrecision(e.target.value)}
                    className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
                  >
                    {LOCATION_PRECISIONS.map((p) => (
                      <option key={p} value={p}>
                        {p === "EXACT" ? "Exact Pin" : "Nearest Intersection"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeCity && (
                <StreetMap
                  centerLat={activeCity.centerLat}
                  centerLng={activeCity.centerLng}
                  zoom={13}
                  spots={citySpots}
                  pickerMode
                  pickedCoords={pickedCoords}
                  onPickCoords={setPickedCoords}
                  heightClass="h-[320px]"
                />
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#FF3131]/60 bg-[#FF3131]/15 px-4 py-3 text-sm text-[#ff8a8a]">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-[#FF1E8E] px-8 py-3 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,30,142,0.45)] transition hover:bg-[#ff3ca0] disabled:opacity-50"
        >
          {submitting ? "Uploading & Publishing..." : "Publish to Street Pulse"}
        </button>
      </div>
    </form>
  );
}
