import {
  ArrowRight,
  CalendarDays,
  Camera,
  Crown,
  Flame,
  Gift,
  MapPin,
  MessageSquareHeart,
  PlusCircle,
  Sparkles,
  Star,
  Store,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { HomeStreetMapSection } from "@/components/HomeStreetMapSection";
import { PostCard } from "@/components/PostCard";
import { SectionBanner } from "@/components/SectionHeader";
import { RolePill } from "@/components/SiteHeader";
import { SponsorViewTracker } from "@/components/SponsorViewTracker";
import { StreetAvatar } from "@/components/StreetAvatar";
import { getAuthSession } from "@/lib/auth";
import {
  LEADERBOARD_PERIODS,
  POST_TYPE_META,
  SPONSOR_CATEGORY_LABELS,
  parseJsonArray,
  type LeaderboardCategory,
  type LeaderboardPeriod,
  type SponsorCategory,
} from "@/lib/constants";
import { getLeaderboard, type LeaderboardResult } from "@/lib/leaderboard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CITY_BANNERS: Record<string, string> = {
  hamilton: "/brand/cities/hamilton-lion.webp",
  toronto: "/brand/cities/toronto-rush.webp",
  "niagara-falls": "/brand/cities/niagara-gorge.webp",
};

type SpotlightProfile = {
  id: string;
  handle: string;
  displayName: string;
  avatarUrl: string;
  role: string;
  bio: string;
  crewName: string | null;
  cameraGear: string | null;
  styleTagsJson: string;
  homeCity: { name: string } | null;
  posts: Array<{
    id: string;
    title: string;
    imageUrl: string;
    avgRating: number;
    ratingCount: number;
    postType: string;
    city: { name: string };
  }>;
  _count: {
    posts: number;
    followers: number;
    reviews: number;
  };
};

async function fetchSpotlightProfile(userId: string | undefined): Promise<SpotlightProfile | null> {
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      handle: true,
      displayName: true,
      avatarUrl: true,
      role: true,
      bio: true,
      crewName: true,
      cameraGear: true,
      styleTagsJson: true,
      homeCity: { select: { name: true } },
      posts: {
        orderBy: [{ avgRating: "desc" }, { createdAt: "desc" }],
        take: 3,
        select: {
          id: true,
          title: true,
          imageUrl: true,
          avgRating: true,
          ratingCount: true,
          postType: true,
          city: { select: { name: true } },
        },
      },
      _count: {
        select: {
          posts: true,
          followers: true,
          reviews: true,
        },
      },
    },
  });
}

function CreatorSpotlightCard({
  label,
  tone,
  period,
  category,
  profile,
  board,
}: {
  label: string;
  tone: "pink" | "cyan";
  period: LeaderboardPeriod;
  category: LeaderboardCategory;
  profile: SpotlightProfile | null;
  board: LeaderboardResult;
}) {
  const leader = board.entries[0] ?? null;
  const isPink = tone === "pink";
  const cardClass = isPink ? "pulse-card-pink" : "pulse-card-cyan";
  const accentText = isPink ? "text-[#FF6BB5]" : "text-[#4DF0FF]";
  const badgeStyle = isPink
    ? "border-[#FF008C]/50 bg-[#FF008C]/15 text-[#FF6BB5]"
    : "border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#4DF0FF]";

  if (!leader || !profile) {
    return (
      <div className={`${cardClass} flex flex-col justify-between rounded-2xl p-5`}>
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-street text-[11px] font-bold uppercase tracking-wider ${badgeStyle}`}
          >
            {isPink ? <Crown className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
            {label} • {period}
          </span>
          <h3 className="mt-4 font-graffiti text-lg text-white">No #1 Ranked Yet</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            Drop your piece or capture in this city and timeframe to claim the #1 spotlight and
            feature your bio &amp; latest drops right at the top of Street Pulse.
          </p>
        </div>
        <Link
          href="/submit"
          className="pulse-btn-pink mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider"
        >
          Drop a Piece →
        </Link>
      </div>
    );
  }

  const tags = parseJsonArray(profile.styleTagsJson).slice(0, 4);
  const specialty =
    category === "ARTIST"
      ? profile.crewName
        ? `Crew: ${profile.crewName}`
        : null
      : profile.cameraGear
      ? `Kit: ${profile.cameraGear}`
      : null;

  const fallbackBio =
    category === "ARTIST"
      ? `${profile.displayName} leads the ${period.toLowerCase()} Street Pulse artist WallRanks with ${leader.metrics.avgStars?.toFixed(1) ?? "0.0"}★ community ratings across ${leader.metrics.postsCount ?? profile._count.posts} drops.`
      : `${profile.displayName} holds #1 in ${period.toLowerCase()} Street Pulse photography, documenting live walls and street culture across ${profile.homeCity?.name ?? "local cities"}.`;

  return (
    <article className={`${cardClass} flex flex-col justify-between rounded-2xl p-5`}>
      <div className="space-y-4">
        {/* Top Rank Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-street text-[11px] font-bold uppercase tracking-wider ${badgeStyle}`}
          >
            {isPink ? <Crown className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
            {label} • {period}
          </span>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE600]/15 px-2.5 py-0.5 font-bold text-[#FFE600]">
              <Star className="h-3 w-3 fill-[#FFE600]" />
              {leader.metrics.avgStars?.toFixed(1) ?? "0.0"} ({leader.metrics.ratingsReceived ?? 0})
            </span>
            <span className="font-street font-extrabold text-white">{leader.score} pts</span>
          </div>
        </div>

        {/* Creator Identity Row */}
        <div className="flex items-start gap-4">
          <Link href={`/u/${profile.handle}`} className="shrink-0">
            <StreetAvatar
              src={profile.avatarUrl}
              alt={profile.displayName}
              role={profile.role}
              size="xl"
              rank={1}
              showCrown
            />
          </Link>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/u/${profile.handle}`}
                className="truncate text-lg font-extrabold text-white transition hover:text-[#FFE600]"
              >
                {profile.displayName}
              </Link>
              <RolePill role={profile.role} />
            </div>
            <p className="text-xs text-zinc-400">
              @{profile.handle}
              {profile.homeCity ? ` • ${profile.homeCity.name}` : ""}
              {specialty ? ` • ${specialty}` : ""}
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5 text-[11px] font-semibold text-zinc-300">
              <span className="rounded-lg bg-[#101017] px-2 py-0.5">
                {profile._count.posts} Drops
              </span>
              <span className="rounded-lg bg-[#101017] px-2 py-0.5">
                {profile._count.followers} Followers
              </span>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-lg bg-[#151520] px-2 py-0.5 ${accentText}`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Bio Writeup */}
        <p className="rounded-xl border border-[#2B2B38] bg-[#0F0F16]/90 p-3 text-xs leading-relaxed text-zinc-200">
          {profile.bio.trim() ? profile.bio : fallbackBio}
        </p>

        {/* Associated Drops Gallery (2-3 Works) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-street font-bold uppercase tracking-wider text-zinc-400">
              Associated Drops
            </span>
            <Link
              href={`/u/${profile.handle}`}
              className={`font-bold hover:underline ${accentText}`}
            >
              Full Portfolio →
            </Link>
          </div>
          {profile.posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-2.5">
              {profile.posts.map((drop) => (
                <Link
                  key={drop.id}
                  href={`/post/${drop.id}`}
                  className="group relative overflow-hidden rounded-xl border border-[#2B2B38] bg-[#101018] transition hover:border-[#FFE600]/65"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={drop.imageUrl}
                      alt={drop.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[10px]">
                    <span className="truncate font-bold text-white group-hover:text-[#FFE600]">
                      {drop.title}
                    </span>
                    <span className="shrink-0 font-bold text-[#FFE600]">
                      {drop.avgRating.toFixed(1)}★
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#2B2B38] p-3 text-center text-xs text-zinc-400">
              Portfolio drops coming soon.
            </div>
          )}
        </div>
      </div>

      {/* Spotlight Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#2B2B38] pt-3 text-xs">
        <Link
          href={`/u/${profile.handle}`}
          className="inline-flex items-center gap-1 font-extrabold text-[#FFE600] hover:underline"
        >
          View Creator Profile <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href={`/leaderboard?category=${category}&period=${period}`}
          className="font-semibold text-zinc-400 hover:text-white"
        >
          {category === "ARTIST" ? "Artists Board" : "Photographers Board"} →
        </Link>
      </div>
    </article>
  );
}

function TopFiveWallRanksColumn({
  title,
  slogan,
  category,
  period,
  citySlug,
  tone,
  board,
}: {
  title: string;
  slogan: string;
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  citySlug: string;
  tone: "pink" | "cyan" | "purple";
  board: LeaderboardResult;
}) {
  const cardClass =
    tone === "pink"
      ? "pulse-card-pink"
      : tone === "cyan"
      ? "pulse-card-cyan"
      : "neon-card border-[#942BFF]/45";

  const accentText =
    tone === "pink"
      ? "text-[#FF6BB5]"
      : tone === "cyan"
      ? "text-[#4DF0FF]"
      : "text-[#D8B4FE]";

  const Icon =
    category === "ARTIST" ? Crown : category === "PHOTOGRAPHER" ? Camera : MessageSquareHeart;

  const topFive = board.entries.slice(0, 5);
  const openSlots = Math.max(0, 5 - topFive.length);
  const topReward = board.rewards[0] ?? null;

  const boardHref = `/leaderboard?category=${category}&period=${period}${
    citySlug !== "all" ? `&city=${citySlug}` : ""
  }`;

  return (
    <div className={`${cardClass} flex flex-col justify-between rounded-2xl p-4`}>
      <div>
        {/* Column Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#2B2B38] pb-3">
          <div>
            <h3 className={`flex items-center gap-1.5 font-graffiti text-sm ${accentText}`}>
              <Icon className="h-4 w-4 shrink-0" />
              {title}
            </h3>
            <p className="mt-0.5 text-[11px] text-zinc-400">{slogan}</p>
          </div>
          <Link
            href={boardHref}
            className="shrink-0 font-street text-[11px] font-bold uppercase tracking-wider text-[#FFE600] hover:underline"
          >
            Full Top 10 →
          </Link>
        </div>

        {/* Top 5 Rows */}
        <div className="mt-3 space-y-2">
          {topFive.map((entry) => {
            const rankBadge =
              entry.rank === 1
                ? "bg-[#FFE600] text-[#0D0D10]"
                : entry.rank === 2
                ? "bg-[#00E5FF]/20 text-[#4DF0FF] border border-[#00E5FF]/40"
                : entry.rank === 3
                ? "bg-[#FF008C]/25 text-[#FF6BB5] border border-[#FF008C]/40"
                : "bg-[#1A1A26] text-zinc-300 border border-[#2B2B38]";

            return (
              <Link
                key={entry.userId}
                href={`/u/${entry.handle}`}
                className="group flex items-center justify-between gap-2 rounded-xl border border-[#252534] bg-[#101017] px-2.5 py-2 transition hover:border-[#FFE600]/50 hover:bg-[#171724]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`font-street inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${rankBadge}`}
                  >
                    {entry.rank}
                  </span>
                  <StreetAvatar
                    src={entry.avatarUrl}
                    alt={entry.displayName}
                    role={entry.role}
                    size="xs"
                    rank={entry.rank}
                    showCrown={entry.rank === 1}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white group-hover:text-[#FFE600]">
                      {entry.displayName}
                    </p>
                    <p className="truncate text-[10px] text-zinc-400">
                      @{entry.handle} •{" "}
                      {category === "REVIEWER"
                        ? `${entry.metrics.ratingsGiven ?? 0} rates • ${entry.metrics.reviewLikesReceived ?? 0} likes`
                        : `${entry.metrics.avgStars?.toFixed(1) ?? "0.0"}★ (${entry.metrics.ratingsReceived ?? 0})`}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-street text-xs font-extrabold text-[#00E5FF]">{entry.score}</p>
                  <p className="text-[9px] uppercase text-zinc-500">pts</p>
                </div>
              </Link>
            );
          })}

          {openSlots > 0 &&
            Array.from({ length: openSlots }).map((_, idx) => {
              const slotNum = topFive.length + idx + 1;
              return (
                <Link
                  key={`open-slot-${category}-${slotNum}`}
                  href={category === "REVIEWER" ? "#community-feed" : "/submit"}
                  className="flex items-center justify-between rounded-xl border border-dashed border-[#2B2B38] bg-[#0D0D13]/70 px-3 py-2 text-[11px] text-zinc-400 transition hover:border-[#FF008C]/60 hover:text-white"
                >
                  <span>
                    #{slotNum} Open Top 5 Spot
                  </span>
                  <span className="font-bold text-[#FF6BB5]">
                    {category === "REVIEWER" ? "Rate Pieces →" : "Drop Work →"}
                  </span>
                </Link>
              );
            })}
        </div>
      </div>

      {/* Compact Sponsor Prize Slot */}
      <div className="mt-3.5 rounded-xl border border-[#FFE600]/35 bg-[#FFE600]/10 p-2.5">
        {topReward ? (
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex min-w-0 items-center gap-2">
              <Gift className="h-3.5 w-3.5 shrink-0 text-[#FFE600]" />
              <div className="min-w-0">
                <p className="truncate font-bold text-[#FFE600]">
                  Prize Slot: {topReward.title}
                </p>
                <p className="truncate text-[10px] text-zinc-300">
                  {topReward.rankRange} • {topReward.sponsorName}
                </p>
              </div>
            </div>
            <Link href="/sponsors" className="shrink-0 font-bold text-white hover:underline">
              Details →
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#FFE600]">
              <Gift className="h-3.5 w-3.5 shrink-0" />
              Sponsor Prize Slot
            </span>
            <Link href="/about#invest" className="font-bold text-white hover:text-[#FFE600]">
              Claim {title.split(" ")[1]} Slot →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; type?: string; sort?: string; period?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";
  const postType = params.type || "ALL";
  const sort = params.sort || "recent";
  const periodParam = (params.period || "MONTHLY").toUpperCase();
  const period: LeaderboardPeriod = LEADERBOARD_PERIODS.includes(
    periodParam as LeaderboardPeriod
  )
    ? (periodParam as LeaderboardPeriod)
    : "MONTHLY";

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
    artistBoard,
    photographerBoard,
    reviewerBoard,
    memberCount,
    totalPostsCount,
    eventsCount,
    spotsCount,
    currentUser,
    mapSpots,
    mapSponsors,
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
    getLeaderboard({ category: "ARTIST", period, citySlug }),
    getLeaderboard({ category: "PHOTOGRAPHER", period, citySlug }),
    getLeaderboard({ category: "REVIEWER", period, citySlug }),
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
    prisma.spot.findMany({
      include: {
        city: { select: { slug: true, name: true } },
        posts: {
          orderBy: [{ avgRating: "desc" }, { createdAt: "desc" }],
          select: { id: true, title: true, imageUrl: true, avgRating: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sponsor.findMany({
      where: { status: "ACTIVE", lat: { not: null }, lng: { not: null } },
      include: { city: { select: { slug: true, name: true } } },
    }),
  ]);

  const [spotlightArtistUser, spotlightPhotographerUser] = await Promise.all([
    fetchSpotlightProfile(artistBoard.entries[0]?.userId),
    fetchSpotlightProfile(photographerBoard.entries[0]?.userId),
  ]);

  function buildFilterUrl(next: {
    city?: string;
    type?: string;
    sort?: string;
    period?: string;
  }) {
    const q = new URLSearchParams();
    const c = next.city ?? citySlug;
    const t = next.type ?? postType;
    const s = next.sort ?? sort;
    const p = next.period ?? period;
    if (c && c !== "all") q.set("city", c);
    if (t && t !== "ALL") q.set("type", t);
    if (s && s !== "recent") q.set("sort", s);
    if (p && p !== "MONTHLY") q.set("period", p);
    const qs = q.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <div className="space-y-8">
      {/* 1. HERO BANNER + LIVE TELEMETRY BAR */}
      <section className="pulse-card-pink relative overflow-hidden rounded-2xl">
        <div className="grid items-center gap-4 lg:grid-cols-12">
          <div className="space-y-3.5 p-5 sm:p-7 lg:col-span-7">
            <span className="inline-block rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3 py-0.5 font-street text-[10px] font-extrabold uppercase tracking-widest text-[#FFE600]">
              Where the Streets Come Alive.
            </span>
            <h1 className="font-graffiti text-3xl leading-tight text-white sm:text-4xl">
              STREET CULTURE <span className="text-[#FFE600]">LIVES HERE</span>
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Create. Capture. Connect. Compete. Share murals, rate pieces 1–5★, pin legal walls on
              the interactive Street Map, and climb Weekly, Monthly &amp; Yearly WallRanks.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/submit"
                className="pulse-btn-pink rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider"
              >
                Drop a Piece →
              </Link>
              <Link
                href={citySlug !== "all" ? `/map?city=${citySlug}` : "/map"}
                className="rounded-xl border border-white/25 bg-[#101016]/85 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#00E5FF] hover:text-[#00E5FF]"
              >
                Explore Street Map
              </Link>
              <Link
                href="/leaderboard"
                className="rounded-xl border border-[#FFE600]/45 bg-[#FFE600]/10 px-4 py-2.5 text-xs font-bold text-[#FFE600] transition hover:bg-[#FFE600]/20"
              >
                Full WallRanks
              </Link>
              <Link
                href="/battles"
                className="rounded-xl border border-[#00E5FF]/45 bg-[#00E5FF]/10 px-4 py-2.5 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/20"
              >
                City Clash Battles
              </Link>
            </div>
          </div>
          <div className="relative h-52 sm:h-64 lg:col-span-5 lg:h-full">
            <img
              src="/brand/ui/hero-muralist.webp"
              alt="Street Pulse Muralist Painting"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Live Telemetry Bar */}
        <div className="grid grid-cols-2 divide-y divide-[#252534] border-t border-[#2B2B38] bg-[#0C0C11]/95 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-zinc-400">
              <Users className="h-3.5 w-3.5 text-[#FF008C]" />
              Members
            </span>
            <span className="font-street font-extrabold text-white">{memberCount}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-[#FFE600]" />
              Pieces &amp; Shots
            </span>
            <span className="font-street font-extrabold text-white">{totalPostsCount}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" />
              Mapped Walls
            </span>
            <span className="font-street font-extrabold text-white">{spotsCount}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-zinc-400">
              <CalendarDays className="h-3.5 w-3.5 text-[#942BFF]" />
              Release Nights
            </span>
            <span className="font-street font-extrabold text-white">{eventsCount}</span>
          </div>
        </div>
      </section>

      {/* 2. TOP #1 ARTIST & TOP #1 PHOTOGRAPHER BIO SPOTLIGHTS */}
      <section className="space-y-4">
        <SectionBanner
          title="TOP #1 CREATOR SPOTLIGHTS"
          subtitle={`Current ${period.toLowerCase()} WallRanks leaders with profile bio & associated drops`}
          tone="gold"
          actionHref="/artists"
          actionLabel="Browse Creator Profiles →"
        />

        <div className="grid gap-5 lg:grid-cols-2">
          <CreatorSpotlightCard
            label="TOP ARTIST SPOTLIGHT"
            tone="pink"
            period={period}
            category="ARTIST"
            profile={spotlightArtistUser}
            board={artistBoard}
          />
          <CreatorSpotlightCard
            label="TOP PHOTOGRAPHER SPOTLIGHT"
            tone="cyan"
            period={period}
            category="PHOTOGRAPHER"
            profile={spotlightPhotographerUser}
            board={photographerBoard}
          />
        </div>
      </section>

      {/* 3. TOP 5 WALLRANKS LEADERBOARDS (ARTISTS / PHOTOGRAPHERS / REVIEWERS) */}
      <section className="space-y-4">
        <SectionBanner
          title="TOP 5 WALLRANKS LEADERBOARDS"
          subtitle="Side-by-side standings across Graffiti Artists, Photographers & Reviewers"
          tone="pink"
          actionHref={`/leaderboard?period=${period}${citySlug !== "all" ? `&city=${citySlug}` : ""}`}
          actionLabel="Open Full WallRanks →"
        />

        {/* Period Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2B2B38] bg-[#101017] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <Trophy className="h-4 w-4 text-[#FFE600]" />
            <span className="font-street font-bold uppercase tracking-wider text-white">
              Timeframe:
            </span>
            <span className="text-zinc-400">
              {citySlug === "all" ? "All Launch Cities" : `Filtered: ${citySlug}`}
            </span>
          </div>
          <div className="inline-flex rounded-xl border border-[#2B2B38] bg-[#0B0B10] p-1">
            {LEADERBOARD_PERIODS.map((p) => (
              <Link
                key={p}
                href={buildFilterUrl({ period: p })}
                className={`rounded-lg px-3 py-1 font-street text-xs font-bold uppercase tracking-wider transition ${
                  period === p
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <TopFiveWallRanksColumn
            title="TOP 5 ARTISTS"
            slogan="Leave Your Mark."
            category="ARTIST"
            period={period}
            citySlug={citySlug}
            tone="pink"
            board={artistBoard}
          />
          <TopFiveWallRanksColumn
            title="TOP 5 PHOTOGRAPHERS"
            slogan="Capture the Culture."
            category="PHOTOGRAPHER"
            period={period}
            citySlug={citySlug}
            tone="cyan"
            board={photographerBoard}
          />
          <TopFiveWallRanksColumn
            title="TOP 5 REVIEWERS"
            slogan="Give Art a Voice."
            category="REVIEWER"
            period={period}
            citySlug={citySlug}
            tone="purple"
            board={reviewerBoard}
          />
        </div>
      </section>

      {/* INTERACTIVE STREET MAP (RIGHT UNDER LEADERBOARDS) */}
      <HomeStreetMapSection
        cities={cities}
        spots={mapSpots}
        sponsors={mapSponsors}
        initialCitySlug={citySlug}
      />

      {/* 4. COMMUNITY FEED & SIDEBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FFE600]/35 bg-[#FFE600]/10 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-3">
          <img
            src="/brand/ui/founding-hamilton-partner.webp"
            alt="Founding Hamilton Partner"
            className="h-9 w-9 shrink-0 rounded-full object-contain"
          />
          <span className="font-semibold text-zinc-200">
            <strong className="font-street uppercase tracking-wider text-[#FFE600]">
              Founding Beta • Launch Preview:
            </strong>{" "}
            Actively onboarding founding Hamilton, Toronto &amp; Niagara creators and our first 3 Founding Anchor partners ($1,000 / 4-month launch special).
          </span>
        </div>
        <div className="flex items-center gap-3 font-bold">
          <Link href="/submit" className="text-[#FF6BB5] hover:underline">
            Drop Real Work →
          </Link>
          <Link href="/media-kit" className="text-[#4DF0FF] hover:underline">
            Partner Media Kit →
          </Link>
        </div>
      </div>

      <section id="community-feed" className="grid gap-6 lg:grid-cols-12">
        {/* Main Feed */}
        <div className="space-y-4 lg:col-span-8">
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
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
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
                  src="/brand/avatars/avatar-09.webp"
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
            <div className="mt-3 space-y-2.5">
              {cities.map((c) => {
                const active = citySlug === c.slug;
                const bannerUrl = CITY_BANNERS[c.slug] || "/brand/cities/hamilton-lion.webp";
                return (
                  <Link
                    key={c.id}
                    href={buildFilterUrl({ city: c.slug })}
                    className={`group relative flex h-16 items-center justify-between overflow-hidden rounded-xl border px-3.5 text-xs transition ${
                      active
                        ? "border-[#FF008C] shadow-[0_0_14px_rgba(255,0,140,0.45)]"
                        : "border-[#2B2B38] hover:border-[#FFE600]/65"
                    }`}
                  >
                    <img
                      src={bannerUrl}
                      alt={`${c.name} street art`}
                      className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-300 group-hover:scale-105 group-hover:opacity-60"
                    />
                    <div
                      className={`absolute inset-0 ${
                        active
                          ? "bg-gradient-to-r from-[#1A0D18]/90 via-[#121219]/75 to-[#121219]/40"
                          : "bg-gradient-to-r from-[#0D0D12]/90 via-[#0D0D12]/70 to-[#0D0D12]/35"
                      }`}
                    />
                    <div className="relative z-10">
                      <p className="font-extrabold text-white">{c.name}</p>
                      <p className="text-[10px] text-zinc-300">
                        {c._count.posts} pieces • {c._count.spots} walls
                      </p>
                    </div>
                    <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF008C] text-xs font-extrabold text-white">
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

          {/* Upcoming Release Night */}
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
                  src="/brand/banners/release-night-crew.webp"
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

          {/* Sponsored Partner */}
          {activeSponsor && (
            <div className="neon-card rounded-2xl border-[#FFE600]/35 p-4">
              <SponsorViewTracker sponsorIds={[activeSponsor.id]} />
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
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <Link href="/sponsors" className="text-[#00E5FF] hover:underline">
                  Sponsors &amp; Top 10 Prizes →
                </Link>
                {activeSponsor.websiteUrl && (
                  <a
                    href={`/api/sponsors/${activeSponsor.id}/go`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#FFE600] hover:underline"
                  >
                    Visit Shop →
                  </a>
                )}
              </div>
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
      </section>
    </div>
  );
}
