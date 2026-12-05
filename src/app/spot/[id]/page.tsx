import { Archive, Camera, Clock, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionBanner } from "@/components/SectionHeader";
import { SpotStatusControl } from "@/components/SpotStatusControl";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetAvatar } from "@/components/StreetAvatar";
import { StreetMap, type MapSpotItem } from "@/components/StreetMap";
import { getAuthSession } from "@/lib/auth";
import { POST_TYPE_META, WALL_TYPE_META, type PostType, type WallType } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "border-[#22C55E]/50 bg-[#22C55E]/15 text-[#86EFAC]",
  BUFFED: "border-[#FF303F]/50 bg-[#FF303F]/15 text-[#FCA5A5]",
  ARCHIVED: "border-zinc-500/50 bg-zinc-500/15 text-zinc-300",
};

export default async function SpotHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getAuthSession();

  const spot = await prisma.spot.findUnique({
    where: { id },
    include: {
      city: true,
      sponsor: { select: { id: true, name: true, logoUrl: true } },
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: { id: true, handle: true, displayName: true, avatarUrl: true, role: true },
          },
          creditedArtist: {
            select: { handle: true, displayName: true },
          },
        },
      },
    },
  });

  if (!spot) notFound();

  const wallMeta =
    WALL_TYPE_META[(spot.wallType as WallType) || "STREET_SIGHTING"] ??
    WALL_TYPE_META.STREET_SIGHTING;
  const statusClass = STATUS_BADGE[spot.status] ?? STATUS_BADGE.ACTIVE;
  const isAdmin = session?.user?.role === "ADMIN";

  const mapSpot: MapSpotItem = {
    id: spot.id,
    title: spot.title,
    neighborhood: spot.neighborhood,
    addressHint: spot.addressHint,
    lat: spot.lat,
    lng: spot.lng,
    wallType: spot.wallType,
    locationPrecision: spot.locationPrecision,
    city: { slug: spot.city.slug, name: spot.city.name },
    posts: spot.posts.map((p) => ({
      id: p.id,
      title: p.title,
      imageUrl: p.imageUrl,
      avgRating: p.avgRating,
    })),
  };

  return (
    <div className="space-y-8">
      {/* Spot Header */}
      <section className="pulse-card-gold rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border px-2.5 py-0.5 font-street text-[11px] font-bold uppercase tracking-wider text-white"
                style={{ borderColor: `${wallMeta.color}88`, backgroundColor: `${wallMeta.color}22` }}
              >
                {wallMeta.label}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-street text-[11px] font-extrabold uppercase tracking-wider ${statusClass}`}
              >
                {spot.status}
              </span>
              <span className="text-xs font-semibold text-zinc-400">
                {spot.city.name} • {spot.neighborhood}
              </span>
            </div>

            <h1 className="font-graffiti text-2xl text-white sm:text-3xl">{spot.title}</h1>
            {spot.addressHint && (
              <p className="flex items-center gap-1.5 text-xs text-zinc-300">
                <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" />
                {spot.addressHint} ({spot.locationPrecision === "INTERSECTION" ? "Nearest Intersection" : "Exact Pin"})
              </p>
            )}
            {spot.status !== "ACTIVE" && (
              <p className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF303F]/40 bg-[#FF303F]/10 px-3 py-1.5 text-xs text-[#FCA5A5]">
                <Archive className="h-3.5 w-3.5" />
                This wall is marked {spot.status}. Historical murals and captures remain archived
                below.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-extrabold uppercase text-[#0D0D10]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Google Maps Directions
            </a>
            <Link
              href={`/submit?spotId=${spot.id}`}
              className="pulse-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
            >
              <Camera className="h-3.5 w-3.5" />
              Log Current Wall
            </Link>
          </div>
        </div>

        {isAdmin && (
          <div className="mt-4">
            <SpotStatusControl spotId={spot.id} currentStatus={spot.status} />
          </div>
        )}
      </section>

      {/* Embedded Map */}
      <section className="space-y-3">
        <StreetMap
          centerLat={spot.lat}
          centerLng={spot.lng}
          zoom={15}
          spots={[mapSpot]}
          selectedSpotId={spot.id}
          heightClass="h-[280px]"
        />
      </section>

      {/* Chronological Wall History Timeline */}
      <section className="space-y-4">
        <SectionBanner
          title={`WALL HISTORY TIMELINE (${spot.posts.length})`}
          subtitle="Chronological layer archive preserving every mural, throw-up, and photo documented on this wall"
          tone="cyan"
        />

        {spot.posts.length === 0 ? (
          <div className="neon-card rounded-2xl p-8 text-center text-sm text-zinc-400">
            No photos or pieces logged on this wall yet. Be the first to archive it.
          </div>
        ) : (
          <div className="relative space-y-5 pl-6 before:absolute before:bottom-4 before:left-2 before:top-4 before:w-0.5 before:bg-gradient-to-b before:from-[#FFE600] before:via-[#FF008C] before:to-[#00E5FF]">
            {spot.posts.map((post, idx) => {
              const typeMeta =
                POST_TYPE_META[(post.postType as PostType) || "ARTIST_PIECE"] ??
                POST_TYPE_META.ARTIST_PIECE;
              const isLatest = idx === 0 && spot.status === "ACTIVE";
              return (
                <article
                  key={post.id}
                  className="neon-card relative overflow-hidden rounded-2xl p-4 sm:p-5"
                >
                  <span
                    className={`absolute -left-[21px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#0D0D10] ${
                      isLatest ? "bg-[#FFE600]" : "bg-[#FF008C]"
                    }`}
                  />
                  <div className="grid gap-4 md:grid-cols-12">
                    <Link
                      href={`/post/${post.id}`}
                      className="overflow-hidden rounded-xl border border-[#2B2B38] bg-[#0C0C12] md:col-span-4"
                    >
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="h-48 w-full object-cover transition hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-col justify-between space-y-3 md:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#161622] px-2.5 py-0.5 font-street text-[10px] font-bold uppercase text-[#FFE600]">
                              <Clock className="h-3 w-3" />
                              {post.createdAt.toLocaleDateString()}
                            </span>
                            {isLatest && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#22C55E]/40 bg-[#22C55E]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#86EFAC]">
                                <ShieldCheck className="h-3 w-3" /> Current Top Layer
                              </span>
                            )}
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${typeMeta.badgeClass}`}
                            >
                              {typeMeta.label}
                            </span>
                          </div>
                          <StarRatingDisplay rating={post.avgRating} count={post.ratingCount} />
                        </div>

                        <Link
                          href={`/post/${post.id}`}
                          className="mt-2 block text-lg font-extrabold text-white hover:text-[#FFE600]"
                        >
                          {post.title}
                        </Link>
                        {post.description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                            {post.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252534] pt-3 text-xs">
                        <div className="flex items-center gap-2.5">
                          <Link href={`/u/${post.author.handle}`} className="flex items-center gap-2">
                            <StreetAvatar
                              src={post.author.avatarUrl}
                              alt={post.author.displayName}
                              role={post.author.role}
                              size="xs"
                            />
                            <span className="font-bold text-white hover:text-[#FFE600]">
                              {post.author.displayName}
                            </span>
                          </Link>
                          {post.creditedArtist && (
                            <span className="text-zinc-400">
                              • Artist:{" "}
                              <Link
                                href={`/u/${post.creditedArtist.handle}`}
                                className="font-semibold text-[#FF6BB5] hover:underline"
                              >
                                @{post.creditedArtist.handle}
                              </Link>
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/post/${post.id}`}
                          className="font-street text-xs font-bold uppercase text-[#00E5FF] hover:underline"
                        >
                          Inspect &amp; Rate →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
