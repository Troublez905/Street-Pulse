import {
  CalendarDays,
  Camera,
  Crown,
  Flame,
  MapPin,
  MessageSquareHeart,
  PlusCircle,
  Sparkles,
  Store,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { RolePill } from "@/components/SiteHeader";
import { StreetAvatar } from "@/components/StreetAvatar";
import { getAuthSession } from "@/lib/auth";
import { POST_TYPE_META, SPONSOR_CATEGORY_LABELS, type SponsorCategory } from "@/lib/constants";
import { getLeaderboard } from "@/lib/leaderboard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; type?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";
  const postType = params.type || "ALL";
  const sort = params.sort || "recent";

  const orderBy =
    sort === "top"
      ? [{ avgRating: "desc" as const }, { ratingCount: "desc" as const }]
      : sort === "discussed"
      ? [{ commentCount: "desc" as const }, { createdAt: "desc" as const }]
      : [{ createdAt: "desc" as const }];

  const session = await getAuthSession();

  const [
    cities,
    posts,
    upcomingEvent,
    activeSponsor,
    topMonthlyArtists,
    memberCount,
    totalPostsCount,
    eventsCount,
    spotsCount,
    currentUser,
  ] = await Promise.all([
    prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true, spots: true } } },
    }),
    prisma.post.findMany({
      where: {
        ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
        ...(postType !== "ALL" ? { postType } : {}),
      },
      include: {
        author: {
          select: { handle: true, displayName: true, avatarUrl: true, role: true },
        },
        creditedArtist: {
          select: { handle: true, displayName: true },
        },
        city: { select: { slug: true, name: true } },
        spot: {
          select: { id: true, title: true, neighborhood: true, wallType: true },
        },
      },
      orderBy,
      take: 30,
    }),
    prisma.releaseNightEvent.findFirst({
      where: {
        status: "UPCOMING",
        ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      },
      include: {
        city: true,
        sponsor: true,
        artists: {
          orderBy: { rank: "asc" },
          include: { user: { select: { handle: true, displayName: true, avatarUrl: true } } },
        },
        _count: { select: { rsvps: true } },
      },
      orderBy: { eventDate: "asc" },
    }),
    prisma.sponsor.findFirst({
      where: {
        status: "ACTIVE",
        ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      },
      include: { city: true, contestRewards: { where: { isActive: true }, take: 1 } },
      orderBy: { tier: "desc" },
    }),
    getLeaderboard({ category: "ARTIST", period: "MONTHLY", citySlug }),
    prisma.user.count(),
    prisma.post.count(),
    prisma.releaseNightEvent.count(),
    prisma.spot.count(),
    session?.user?.id
      ? prisma.user.findUnique({
          where: { id: session.user.id },
          include: {
            homeCity: true,
            _count: { select: { posts: true, followers: true, following: true } },
          },
        })
      : Promise.resolve(null),
  ]);

  const spotlightLeader = topMonthlyArtists.entries[0] || null;
  const spotlightUser = spotlightLeader
    ? await prisma.user.findUnique({
        where: { id: spotlightLeader.userId },
        include: {
          homeCity: true,
          _count: { select: { posts: true, followers: true, following: true } },
        },
      })
    : null;

  function buildFilterUrl(next: { city?: string; type?: string; sort?: string }) {
    const q = new URLSearchParams();
    const c = next.city ?? citySlug;
    const t = next.type ?? postType;
    const s = next.sort ?? sort;
    if (c && c !== "all") q.set("city", c);
    if (t && t !== "ALL") q.set("type", t);
    if (s && s !== "recent") q.set("sort", s);
    const qs = q.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* LEFT RAIL: Profile Card + Launch Cities */}
      <aside className="space-y-5 lg:col-span-3">
        {/* Member / Join Card */}
        <div className="pulse-card-pink rounded-2xl p-5">
          {currentUser ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <StreetAvatar
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  role={currentUser.role}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate font-extrabold text-white">{currentUser.displayName}</p>
                  <p className="text-xs text-zinc-400">@{currentUser.handle}</p>
                  <div className="mt-1">
                    <RolePill role={currentUser.role} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#101016] p-2.5 text-center text-xs">
                <div>
                  <p className="font-extrabold text-white">{currentUser._count.posts}</p>
                  <p className="text-[10px] text-zinc-400">Posts</p>
                </div>
                <div>
                  <p className="font-extrabold text-[#FFE600]">{currentUser._count.followers}</p>
                  <p className="text-[10px] text-zinc-400">Followers</p>
                </div>
                <div>
                  <p className="font-extrabold text-[#00E5FF]">{currentUser._count.following}</p>
                  <p className="text-[10px] text-zinc-400">Following</p>
                </div>
              </div>
              <Link
                href="/submit"
                className="pulse-btn-pink flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold uppercase tracking-wider"
              >
                <PlusCircle className="h-4 w-4" />
                + Create Post
              </Link>
              <div className="space-y-1 border-t border-[#2B2B38] pt-3 text-xs font-semibold text-zinc-300">
                <Link
                  href={`/u/${currentUser.handle}`}
                  className="block rounded-lg px-2.5 py-1.5 hover:bg-[#1E1E2C] hover:text-white"
                >
                  My Portfolio &amp; Map
                </Link>
                <Link
                  href="/settings"
                  className="block rounded-lg px-2.5 py-1.5 hover:bg-[#1E1E2C] hover:text-white"
                >
                  Avatar &amp; Role Settings
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-center">
              <img
                src="/brand/avatars/avatar-01.webp"
                alt="Street Pulse Avatar"
                className="mx-auto h-16 w-16 rounded-full border-2 border-[#FF008C] object-cover"
              />
              <div>
                <h2 className="font-graffiti text-base text-[#FFE600]">JOIN THE CREW</h2>
                <p className="mt-1 text-xs text-zinc-300">
                  Sign in with Google as an Artist, Photographer, or Reviewer.
                </p>
              </div>
              <Link
                href="/auth/signin"
                className="pulse-btn-pink block w-full rounded-xl py-2.5 text-xs font-extrabold uppercase tracking-wider"
              >
                Google Sign In →
              </Link>
            </div>
          )}
        </div>

        {/* Launch Cities Card */}
        <div className="pulse-card-gold rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-graffiti text-sm text-[#FFE600]">LAUNCH CITIES</h2>
            <Link href="/map" className="text-[11px] font-semibold text-[#00E5FF] hover:underline">
              Open Map →
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {cities.map((c) => {
              const active = citySlug === c.slug;
              return (
                <Link
                  key={c.id}
                  href={buildFilterUrl({ city: c.slug })}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                    active
                      ? "border-[#FF008C] bg-[#FF008C]/20 text-white"
                      : "border-[#2B2B38] bg-[#121219] text-zinc-200 hover:border-[#FFE600]/60"
                  }`}
                >
                  <div>
                    <p className="font-bold">{c.name}</p>
                    <p className="text-[10px] text-zinc-400">
                      {c._count.posts} pieces • {c._count.spots} walls
                    </p>
                  </div>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF008C] text-xs font-extrabold text-white">
                    →
                  </span>
                </Link>
              );
            })}
            {citySlug !== "all" && (
              <Link
                href={buildFilterUrl({ city: "all" })}
                className="block pt-1 text-center text-xs font-semibold text-[#FFE600] hover:underline"
              >
                Show All Cities
              </Link>
            )}
          </div>
        </div>

        {/* WallRanks Role Quick Links */}
        <div className="neon-card rounded-2xl p-4 space-y-2">
          <p className="font-graffiti text-xs text-white">WALLRANKS BOARDS</p>
          <Link
            href="/leaderboard?category=ARTIST"
            className="flex items-center justify-between rounded-xl bg-[#121219] px-3 py-2 text-xs font-bold text-[#FF6BB5] hover:bg-[#1B1B28]"
          >
            <span className="inline-flex items-center gap-2">
              <Crown className="h-4 w-4" /> Artists • Leave Your Mark
            </span>
            <span>→</span>
          </Link>
          <Link
            href="/leaderboard?category=PHOTOGRAPHER"
            className="flex items-center justify-between rounded-xl bg-[#121219] px-3 py-2 text-xs font-bold text-[#4DF0FF] hover:bg-[#1B1B28]"
          >
            <span className="inline-flex items-center gap-2">
              <Camera className="h-4 w-4" /> Photographers • Capture
            </span>
            <span>→</span>
          </Link>
          <Link
            href="/leaderboard?category=REVIEWER"
            className="flex items-center justify-between rounded-xl bg-[#121219] px-3 py-2 text-xs font-bold text-[#D8B4FE] hover:bg-[#1B1B28]"
          >
            <span className="inline-flex items-center gap-2">
              <MessageSquareHeart className="h-4 w-4" /> Reviewers • Give Voice
            </span>
            <span>→</span>
          </Link>
        </div>
      </aside>

      {/* CENTER COLUMN: Hero Banner + Featured Feed + Release Nights & Spotlight */}
      <div className="space-y-6 lg:col-span-6">
        {/* STREET CULTURE LIVES HERE Hero */}
        <section className="pulse-card-pink relative overflow-hidden rounded-2xl">
          <div className="grid items-center gap-4 sm:grid-cols-12">
            <div className="space-y-3 p-5 sm:col-span-7 sm:p-6">
              <span className="inline-block rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#FFE600]">
                Where the Streets Come Alive.
              </span>
              <h1 className="font-graffiti text-2xl leading-tight text-white sm:text-3xl">
                STREET CULTURE <span className="text-[#FFE600]">LIVES HERE</span>
              </h1>
              <p className="text-xs leading-relaxed text-zinc-300">
                Create. Capture. Connect. Compete. Share murals, rate pieces 1–5★, pin legal walls
                on Google Maps, and climb Weekly, Monthly &amp; Yearly WallRanks.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  href="/submit"
                  className="pulse-btn-pink rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wide"
                >
                  Drop a Piece →
                </Link>
                <Link
                  href={citySlug !== "all" ? `/map?city=${citySlug}` : "/map"}
                  className="rounded-xl border border-white/25 bg-[#101016]/80 px-4 py-2 text-xs font-bold text-white hover:border-[#00E5FF] hover:text-[#00E5FF]"
                >
                  Explore Street Map
                </Link>
              </div>
            </div>
            <div className="relative h-48 sm:col-span-5 sm:h-full">
              <img
                src="/brand/ui/hero-muralist.webp"
                alt="Street Pulse Muralist Painting"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Featured Community Posts Header & Filters */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#2B2B38] bg-[#121219] p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 font-graffiti text-base text-[#FFE600]">
              <Crown className="h-4 w-4 text-[#FFE600]" />
              FEATURED COMMUNITY POSTS
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "ALL", label: "All" },
                { key: "ARTIST_PIECE", label: POST_TYPE_META.ARTIST_PIECE.label },
                { key: "PHOTOGRAPH", label: POST_TYPE_META.PHOTOGRAPH.label },
                { key: "ARTIST_GRAPHIC", label: POST_TYPE_META.ARTIST_GRAPHIC.label },
              ].map((tab) => (
                <Link
                  key={tab.key}
                  href={buildFilterUrl({ type: tab.key })}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    postType === tab.key
                      ? "bg-[#FF008C] text-white"
                      : "bg-[#1C1C27] text-zinc-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
              {[
                { key: "recent", label: "Fresh", icon: Sparkles },
                { key: "top", label: "Top Rated", icon: Flame },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <Link
                    key={s.key}
                    href={buildFilterUrl({ sort: s.key })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      sort === s.key
                        ? "bg-[#00E5FF]/20 text-[#4DF0FF]"
                        : "bg-[#1C1C27] text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {s.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="neon-card rounded-2xl p-10 text-center">
              <p className="text-base font-bold text-white">No pieces match this filter yet.</p>
              <Link
                href="/submit"
                className="pulse-btn-pink mt-3 inline-block rounded-xl px-5 py-2 text-xs font-bold uppercase"
              >
                Drop the First Piece
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>

        {/* Bottom Spotlight Row: Upcoming Release Night + #1 Creator Spotlight */}
        <section className="grid gap-4 sm:grid-cols-2">
          {upcomingEvent && (
            <div className="pulse-card-gold flex flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-graffiti text-xs text-[#FFE600]">
                    <CalendarDays className="h-4 w-4" />
                    UPCOMING RELEASE NIGHT
                  </span>
                  <Link href="/events" className="text-[11px] text-[#00E5FF] hover:underline">
                    View All →
                  </Link>
                </div>
                <img
                  src="/brand/ui/card-event-jam.webp"
                  alt={upcomingEvent.title}
                  className="mt-3 h-24 w-full rounded-xl object-cover"
                />
                <h3 className="mt-2.5 text-sm font-extrabold text-white">{upcomingEvent.title}</h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {upcomingEvent.venueName} ({upcomingEvent.city.name}) • {upcomingEvent._count.rsvps}{" "}
                  attending
                </p>
              </div>
              <Link
                href={`/events/${upcomingEvent.slug}`}
                className="pulse-btn-pink mt-3 block rounded-xl py-2 text-center text-xs font-extrabold uppercase"
              >
                RSVP &amp; Door Prizes
              </Link>
            </div>
          )}

          {spotlightUser && spotlightLeader && (
            <div className="pulse-card-pink flex flex-col justify-between rounded-2xl p-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-graffiti text-xs text-[#FFE600]">
                  <Crown className="h-4 w-4" />
                  CREATOR SPOTLIGHT
                </span>
                <img
                  src="/brand/ui/card-mural-queen.webp"
                  alt="Creator Spotlight Artwork"
                  className="mt-3 h-24 w-full rounded-xl object-cover"
                />
                <div className="mt-2.5 flex items-center gap-2.5">
                  <StreetAvatar
                    src={spotlightUser.avatarUrl}
                    alt={spotlightUser.displayName}
                    role={spotlightUser.role}
                    size="sm"
                    rank={spotlightLeader.rank}
                    showCrown={spotlightLeader.rank === 1}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-white">
                      {spotlightUser.displayName}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      #{spotlightLeader.rank} Monthly WallRanks • {spotlightLeader.score} pts
                    </p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-zinc-300">{spotlightUser.bio}</p>
              </div>
              <Link
                href={`/u/${spotlightUser.handle}`}
                className="mt-3 block rounded-xl border border-[#FFE600]/60 bg-[#FFE600]/10 py-2 text-center text-xs font-extrabold uppercase text-[#FFE600] hover:bg-[#FFE600]/20"
              >
                View Profile →
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* RIGHT RAIL: Live Stats + Trending Wall Banner + Monthly WallRanks + Sponsor CTA */}
      <aside className="space-y-5 lg:col-span-3">
        {/* STREET PULSE LIVE NOW */}
        <div className="pulse-card-pink rounded-2xl p-5">
          <h2 className="font-graffiti text-sm text-white">
            STREET PULSE <span className="text-[#FFE600]">LIVE NOW</span>
          </h2>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#111118] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <Users className="h-4 w-4 text-[#FF008C]" />
                Community Members
              </span>
              <span className="font-extrabold text-white">{memberCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#111118] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <Flame className="h-4 w-4 text-[#FFE600]" />
                Pieces &amp; Shots
              </span>
              <span className="font-extrabold text-white">{totalPostsCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#111118] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <MapPin className="h-4 w-4 text-[#00E5FF]" />
                Mapped Walls
              </span>
              <span className="font-extrabold text-white">{spotsCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#111118] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <CalendarDays className="h-4 w-4 text-[#942BFF]" />
                Release Nights
              </span>
              <span className="font-extrabold text-white">{eventsCount}</span>
            </div>
          </div>
        </div>

        {/* Trending Murals Graphic + Monthly Top 3 WallRanks */}
        <div className="pulse-card-gold rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-graffiti text-xs text-[#FFE600]">
              <Trophy className="h-4 w-4" />
              MONTHLY WALLRANKS
            </h2>
            <Link
              href={citySlug !== "all" ? `/leaderboard?city=${citySlug}` : "/leaderboard"}
              className="text-[11px] font-semibold text-[#00E5FF] hover:underline"
            >
              View All →
            </Link>
          </div>
          <img
            src="/brand/ui/card-trending-wall.webp"
            alt="Street Pulse Trending Wall"
            className="mt-2.5 h-20 w-full rounded-xl object-cover"
          />
          <div className="mt-3 space-y-2">
            {topMonthlyArtists.entries.slice(0, 3).map((entry) => (
              <Link
                key={entry.userId}
                href={`/u/${entry.handle}`}
                className="flex items-center justify-between rounded-xl bg-[#111118] px-3 py-2 hover:bg-[#1B1B28]"
              >
                <div className="flex items-center gap-2.5">
                  <StreetAvatar
                    src={entry.avatarUrl}
                    alt={entry.displayName}
                    role={entry.role}
                    size="xs"
                    rank={entry.rank}
                  />
                  <div>
                    <p className="text-xs font-bold text-white">{entry.displayName}</p>
                    <p className="text-[10px] text-zinc-400">
                      {entry.metrics.avgStars?.toFixed(1) ?? "0.0"}★ ({entry.metrics.ratingsReceived ?? 0} votes)
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#00E5FF]">{entry.score}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Sponsored Partner */}
        {activeSponsor && (
          <div className="neon-card rounded-2xl border-[#FFE600]/35 p-4">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#FFE600]">
              <span className="inline-flex items-center gap-1">
                <Store className="h-3.5 w-3.5" />
                Sponsored Partner
              </span>
              <span>{activeSponsor.city.name}</span>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <img
                src={activeSponsor.logoUrl}
                alt={activeSponsor.name}
                className="h-11 w-11 rounded-xl border border-[#2B2B38] object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{activeSponsor.name}</p>
                <p className="text-xs text-zinc-400">
                  {SPONSOR_CATEGORY_LABELS[activeSponsor.category as SponsorCategory] ??
                    activeSponsor.category}
                </p>
              </div>
            </div>
            {activeSponsor.contestRewards[0] && (
              <p className="mt-2.5 rounded-lg bg-[#FFE600]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#FFE600]">
                Top 10 Prize: {activeSponsor.contestRewards[0].title}
              </p>
            )}
            <Link
              href="/sponsors"
              className="mt-2.5 inline-block text-xs font-semibold text-[#00E5FF] hover:underline"
            >
              Sponsors &amp; Top 10 Prizes →
            </Link>
          </div>
        )}

        {/* Create. Share. Collab. Rep Your City Promo Card */}
        <Link
          href="/submit"
          className="group block overflow-hidden rounded-2xl border border-[#FF008C]/50 transition hover:scale-[1.02]"
        >
          <img
            src="/brand/ui/cta-spray-rep.webp"
            alt="Create. Share. Collab. Rep Your City."
            className="w-full object-cover"
          />
        </Link>
      </aside>
    </div>
  );
}
