import { Camera, ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostDetailInteractions } from "@/components/PostDetailInteractions";
import { RolePill } from "@/components/SiteHeader";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetMap } from "@/components/StreetMap";
import { getAuthSession } from "@/lib/auth";
import { POST_TYPE_META, WALL_TYPE_META, parseJsonArray, type PostType, type WallType } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getAuthSession();
  const viewerId = session?.user?.id ?? null;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          handle: true,
          displayName: true,
          avatarUrl: true,
          role: true,
          crewName: true,
          cameraGear: true,
        },
      },
      creditedArtist: {
        select: { id: true, handle: true, displayName: true, avatarUrl: true },
      },
      city: true,
      spot: {
        include: {
          sponsor: { select: { name: true, slug: true } },
          posts: {
            where: { id: { not: id } },
            take: 6,
            orderBy: { createdAt: "desc" },
            include: {
              author: { select: { handle: true, displayName: true } },
            },
          },
        },
      },
      reviews: {
        orderBy: [{ likeCount: "desc" }, { createdAt: "desc" }],
        include: {
          reviewer: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              avatarUrl: true,
              role: true,
              badges: {
                orderBy: { awardedAt: "desc" },
                take: 2,
                select: { badgeKey: true, label: true, tone: true },
              },
            },
          },
          likes: viewerId
            ? { where: { userId: viewerId }, select: { id: true } }
            : false,
        },
      },
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: "asc" },
        include: {
          author: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              avatarUrl: true,
              role: true,
              badges: {
                orderBy: { awardedAt: "desc" },
                take: 2,
                select: { badgeKey: true, label: true, tone: true },
              },
            },
          },
          replies: {
            orderBy: { createdAt: "asc" },
            include: {
              author: {
                select: {
                  id: true,
                  handle: true,
                  displayName: true,
                  avatarUrl: true,
                  role: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!post) notFound();

  const typeMeta =
    POST_TYPE_META[(post.postType as PostType) || "ARTIST_PIECE"] ??
    POST_TYPE_META.ARTIST_PIECE;
  const tags = parseJsonArray(post.styleTagsJson);
  const wallMeta = post.spot
    ? WALL_TYPE_META[(post.spot.wallType as WallType) || "STREET_SIGHTING"]
    : null;

  const formattedReviews = post.reviews.map((r) => ({
    id: r.id,
    stars: r.stars,
    body: r.body,
    likeCount: r.likeCount,
    likedByMe: Array.isArray(r.likes) ? r.likes.length > 0 : false,
    createdAt: r.createdAt.toISOString(),
    reviewer: r.reviewer,
  }));

  const formattedComments = post.comments.map((c) => ({
    id: c.id,
    body: c.body,
    createdAt: c.createdAt.toISOString(),
    author: c.author,
    replies: c.replies.map((rep) => ({
      id: rep.id,
      body: rep.body,
      createdAt: rep.createdAt.toISOString(),
      author: rep.author,
    })),
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Main Image & Interactions */}
      <div className="space-y-6 lg:col-span-8">
        <div className="neon-card overflow-hidden rounded-2xl">
          <div className="relative bg-[#08080F]">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="max-h-[580px] w-full object-contain"
            />
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${typeMeta.badgeClass}`}
              >
                {typeMeta.label}
              </span>
              <span className="rounded-full border border-[#2A2A3F] bg-[#161626] px-2.5 py-0.5 text-xs font-semibold text-zinc-200">
                {post.city.name}
              </span>
              {wallMeta && (
                <span className="rounded-full border border-[#2A2A3F] bg-[#161626] px-2.5 py-0.5 text-xs font-semibold text-[#00E5FF]">
                  {wallMeta.label}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <h1 className="font-graffiti text-2xl text-white sm:text-3xl">{post.title}</h1>
              <StarRatingDisplay rating={post.avgRating} count={post.ratingCount} size="md" />
            </div>

            {post.description && (
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">{post.description}</p>
            )}

            {tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[#222236] px-2.5 py-1 text-xs font-medium text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <PostDetailInteractions
          postId={post.id}
          authorId={post.author.id}
          initialAvgRating={post.avgRating}
          initialRatingCount={post.ratingCount}
          initialReviews={formattedReviews}
          initialComments={formattedComments}
        />
      </div>

      {/* Right Sidebar: Creator, Credited Artist & Mapped Wall Location */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="neon-card rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            Posted By
          </p>
          <Link
            href={`/u/${post.author.handle}`}
            className="mt-3 flex items-center gap-3 hover:opacity-90"
          >
            <img
              src={post.author.avatarUrl}
              alt={post.author.displayName}
              className="h-12 w-12 rounded-full border-2 border-[#FF1E8E] object-cover"
            />
            <div>
              <p className="text-base font-bold text-white">{post.author.displayName}</p>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-xs text-zinc-400">@{post.author.handle}</span>
                <RolePill role={post.author.role} />
              </div>
            </div>
          </Link>
          {post.author.crewName && (
            <p className="mt-3 text-xs text-zinc-400">Crew: {post.author.crewName}</p>
          )}
          {post.author.cameraGear && (
            <p className="mt-1 text-xs text-zinc-400">Gear: {post.author.cameraGear}</p>
          )}

          {post.postType === "PHOTOGRAPH" && (post.creditedArtist || post.creditedArtistName) && (
            <div className="mt-4 border-t border-[#26263A] pt-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                Credited Street Artist
              </p>
              {post.creditedArtist ? (
                <Link
                  href={`/u/${post.creditedArtist.handle}`}
                  className="mt-2 flex items-center gap-2 text-sm font-bold text-[#FF6BB5] hover:underline"
                >
                  <img
                    src={post.creditedArtist.avatarUrl}
                    alt={post.creditedArtist.displayName}
                    className="h-7 w-7 rounded-full"
                  />
                  {post.creditedArtist.displayName} (@{post.creditedArtist.handle})
                </Link>
              ) : (
                <p className="mt-1 text-sm font-semibold text-white">{post.creditedArtistName}</p>
              )}
            </div>
          )}
        </div>

        {/* Location Card & Mini Map */}
        {post.spot && (
          <div className="neon-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-[#00E5FF]">
                <MapPin className="h-4 w-4" />
                Wall Location
              </h2>
              <span className="rounded bg-[#1D1D30] px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                {post.spot.locationPrecision}
              </span>
            </div>

            <p className="mt-2 text-base font-bold text-white">{post.spot.title}</p>
            <p className="text-xs text-zinc-400">
              {post.spot.neighborhood} • {post.city.name}
            </p>
            {post.spot.addressHint && (
              <p className="mt-1 text-xs text-zinc-300">{post.spot.addressHint}</p>
            )}

            <div className="mt-3">
              <StreetMap
                centerLat={post.spot.lat}
                centerLng={post.spot.lng}
                zoom={15}
                spots={[
                  {
                    id: post.spot.id,
                    title: post.spot.title,
                    neighborhood: post.spot.neighborhood,
                    addressHint: post.spot.addressHint,
                    lat: post.spot.lat,
                    lng: post.spot.lng,
                    wallType: post.spot.wallType,
                    locationPrecision: post.spot.locationPrecision,
                    city: { slug: post.city.slug, name: post.city.name },
                    posts: [
                      {
                        id: post.id,
                        title: post.title,
                        imageUrl: post.imageUrl,
                        avgRating: post.avgRating,
                      },
                    ],
                  },
                ]}
                selectedSpotId={post.spot.id}
                heightClass="h-52"
              />
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${post.spot.lat},${post.spot.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-extrabold uppercase text-[#08080F] hover:bg-[#61efff]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Get Google Maps Directions
              </a>

              <Link
                href={`/spot/${post.spot.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FFE600]/60 bg-[#FFE600]/10 px-4 py-2 text-xs font-bold text-[#FFE600] hover:bg-[#FFE600]/20"
              >
                Wall History Timeline →
              </Link>

              <Link
                href={`/submit?spotId=${post.spot.id}&cityId=${post.city.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FF1E8E]/60 bg-[#FF1E8E]/15 px-4 py-2 text-xs font-bold text-[#FF6BB5] hover:bg-[#FF1E8E]/25"
              >
                <Camera className="h-3.5 w-3.5" />
                Add Your Photo of This Wall
              </Link>
            </div>

            {post.spot.posts.length > 0 && (
              <div className="mt-4 border-t border-[#26263A] pt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">
                  Other Angles at This Spot
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {post.spot.posts.map((other) => (
                    <Link
                      key={other.id}
                      href={`/post/${other.id}`}
                      className="overflow-hidden rounded-lg border border-[#2A2A3F] bg-[#12121D] hover:border-[#00E5FF]"
                    >
                      <img
                        src={other.imageUrl}
                        alt={other.title}
                        className="h-20 w-full object-cover"
                      />
                      <p className="truncate px-2 py-1 text-[11px] font-semibold text-zinc-200">
                        @{other.author.handle}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
