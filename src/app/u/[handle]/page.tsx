import { Camera, Crown, MapPin, Settings, Star, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeStrip } from "@/components/BadgeStrip";
import { FollowButton } from "@/components/FollowButton";
import { PostCard } from "@/components/PostCard";
import { RolePill } from "@/components/SiteHeader";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetAvatar } from "@/components/StreetAvatar";
import { StreetMap, type MapSpotItem } from "@/components/StreetMap";
import { getAuthSession } from "@/lib/auth";
import { syncUserBadges } from "@/lib/badges";
import { parseJsonArray } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function defaultBannerForRole(role: string): string {
  if (role === "ARTIST") return "/brand/banners/profile-cover-artist.webp";
  if (role === "PHOTOGRAPHER") return "/brand/banners/profile-cover-photographer.webp";
  return "/brand/banners/profile-cover-reviewer.webp";
}

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const session = await getAuthSession();

  const user = await prisma.user.findUnique({
    where: { handle: handle.toLowerCase() },
    include: {
      homeCity: true,
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: { handle: true, displayName: true, avatarUrl: true, role: true },
          },
          creditedArtist: { select: { handle: true, displayName: true } },
          city: { select: { slug: true, name: true } },
          spot: {
            select: {
              id: true,
              title: true,
              neighborhood: true,
              addressHint: true,
              lat: true,
              lng: true,
              wallType: true,
              locationPrecision: true,
            },
          },
        },
      },
      creditedPosts: {
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: { handle: true, displayName: true, avatarUrl: true, role: true },
          },
          creditedArtist: { select: { handle: true, displayName: true } },
          city: { select: { slug: true, name: true } },
          spot: {
            select: { id: true, title: true, neighborhood: true, wallType: true },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          post: {
            select: {
              id: true,
              title: true,
              imageUrl: true,
              city: { select: { name: true, slug: true } },
              author: { select: { handle: true, displayName: true } },
            },
          },
        },
      },
      _count: {
        select: { followers: true, following: true, posts: true, reviews: true },
      },
    },
  });

  if (!user) notFound();

  const isMe = session?.user?.id === user.id;
  const isFollowing =
    session?.user?.id && !isMe
      ? Boolean(
          await prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: session.user.id,
                followingId: user.id,
              },
            },
          })
        )
      : false;

  const badges = await syncUserBadges(user.id);
  const styles = parseJsonArray(user.styleTagsJson);
  const totalLikesReceived = user.reviews.reduce((sum, r) => sum + r.likeCount, 0);
  const totalRatingsReceived = user.posts.reduce((sum, p) => sum + p.ratingCount, 0);
  const avgStar =
    totalRatingsReceived > 0
      ? user.posts.reduce((sum, p) => sum + p.avgRating * p.ratingCount, 0) / totalRatingsReceived
      : 0;

  // Build unique mapped locations for this profile's posts
  const spotMap = new Map<string, MapSpotItem>();
  for (const post of user.posts) {
    if (!post.spot) continue;
    const existing = spotMap.get(post.spot.id);
    if (existing) {
      existing.posts.push({
        id: post.id,
        title: post.title,
        imageUrl: post.imageUrl,
        avgRating: post.avgRating,
      });
    } else {
      spotMap.set(post.spot.id, {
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
      });
    }
  }
  const profileSpots = Array.from(spotMap.values());
  const centerLat = profileSpots[0]?.lat ?? user.homeCity?.centerLat ?? 43.2557;
  const centerLng = profileSpots[0]?.lng ?? user.homeCity?.centerLng ?? -79.8711;

  return (
    <div className="space-y-8">
      {/* Profile Hero Header */}
      <section className="neon-card overflow-hidden rounded-2xl">
        <div className="relative h-36 bg-[#0B0B14] sm:h-48">
          <img
            src={user.bannerUrl || defaultBannerForRole(user.role)}
            alt={`${user.displayName} banner`}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12121D] via-transparent to-transparent" />
        </div>

        <div className="relative px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <StreetAvatar
                src={user.avatarUrl}
                alt={user.displayName}
                role={user.role}
                size="xl"
                showCrown={user.isVerified && user.role === "ARTIST"}
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-graffiti text-xl text-white sm:text-2xl">
                    {user.displayName}
                  </h1>
                  <RolePill role={user.role} />
                </div>
                <p className="text-xs text-zinc-400">
                  @{user.handle}
                  {user.homeCity ? ` • ${user.homeCity.name}` : ""}
                  {user.crewName ? ` • Crew: ${user.crewName}` : ""}
                  {user.cameraGear ? ` • Gear: ${user.cameraGear}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isMe ? (
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2A3F] bg-[#1A1A2B] px-4 py-2 text-xs font-bold text-white hover:border-[#FFD400]"
                >
                  <Settings className="h-4 w-4" />
                  Edit Profile
                </Link>
              ) : (
                <FollowButton
                  handle={user.handle}
                  initialFollowing={isFollowing}
                  initialFollowers={user._count.followers}
                />
              )}
            </div>
          </div>

          {user.bio && <p className="mt-4 max-w-3xl text-sm text-zinc-300">{user.bio}</p>}

          {badges.length > 0 && (
            <div className="mt-3">
              <BadgeStrip badges={badges} />
            </div>
          )}

          {styles.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {styles.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-[#232338] px-2.5 py-0.5 text-xs font-semibold text-[#FF6BB5]"
                >
                  #{s}
                </span>
              ))}
            </div>
          )}

          {/* Stats Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#26263A] pt-4 sm:grid-cols-4">
            <div className="rounded-xl bg-[#12121E] p-3">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Posts Shared</p>
              <p className="mt-1 text-xl font-extrabold text-white">{user._count.posts}</p>
            </div>
            <div className="rounded-xl bg-[#12121E] p-3">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Piece Avg Rating</p>
              <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-[#FFD400]">
                <Star className="h-4 w-4 fill-[#FFD400]" />
                {avgStar > 0 ? avgStar.toFixed(1) : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-[#12121E] p-3">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Reviews Given</p>
              <p className="mt-1 text-xl font-extrabold text-[#00E5FF]">{user._count.reviews}</p>
            </div>
            <div className="rounded-xl bg-[#12121E] p-3">
              <p className="text-[11px] font-bold uppercase text-zinc-400">
                Review Likes Bonus
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xl font-extrabold text-[#D8B4FE]">
                <ThumbsUp className="h-4 w-4" />
                {totalLikesReceived} (+{totalLikesReceived * 4} pts)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Grid (Artwork / Graphics / Street Photography) */}
      {(user.posts.length > 0 || user.role === "ARTIST" || user.role === "PHOTOGRAPHER") && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
              {user.role === "PHOTOGRAPHER" ? (
                <Camera className="h-5 w-5 text-[#00E5FF]" />
              ) : (
                <Crown className="h-5 w-5 text-[#FF1E8E]" />
              )}
              {user.role === "PHOTOGRAPHER"
                ? "Street Photography Gallery"
                : "Artwork & Graphics Portfolio"}
            </h2>
            {isMe && (
              <Link
                href="/submit"
                className="rounded-xl bg-[#FFD400] px-3 py-1.5 text-xs font-extrabold uppercase text-[#08080F]"
              >
                + New Post
              </Link>
            )}
          </div>

          {user.posts.length === 0 ? (
            <div className="neon-card rounded-2xl p-8 text-center text-sm text-zinc-400">
              No artwork or street photos uploaded yet.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {user.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Mapped Locations of This Profile's Pieces */}
      {profileSpots.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
            <MapPin className="h-5 w-5 text-[#00E5FF]" />
            Mapped Piece Locations ({profileSpots.length})
          </h2>
          <StreetMap
            centerLat={centerLat}
            centerLng={centerLng}
            zoom={12}
            spots={profileSpots}
            heightClass="h-[360px]"
          />
        </section>
      )}

      {/* Photos Taken of This Artist by Photographers */}
      {user.creditedPosts.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
            <Camera className="h-5 w-5 text-[#FFD400]" />
            Captured by Community Photographers ({user.creditedPosts.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {user.creditedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews & Critiques Written */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-white">
          Critiques &amp; Ratings Written ({user.reviews.length})
        </h2>
        {user.reviews.length === 0 ? (
          <div className="neon-card rounded-2xl p-6 text-center text-sm text-zinc-400">
            No critiques written yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {user.reviews.map((rev) => (
              <Link
                key={rev.id}
                href={`/post/${rev.post.id}`}
                className="neon-card flex gap-3 rounded-2xl p-4 hover:border-[#A855F7]"
              >
                <img
                  src={rev.post.imageUrl}
                  alt={rev.post.title}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-white">{rev.post.title}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A855F7]/20 px-2 py-0.5 text-[11px] font-bold text-[#E9D5FF]">
                      <ThumbsUp className="h-3 w-3" />
                      {rev.likeCount}
                    </span>
                  </div>
                  <div className="mt-1">
                    <StarRatingDisplay rating={rev.stars} />
                  </div>
                  {rev.body && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-zinc-300">{rev.body}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
