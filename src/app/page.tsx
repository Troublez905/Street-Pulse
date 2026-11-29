import { CalendarDays, Crown, Flame, MapPin, Sparkles, Store, Trophy } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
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

  const [cities, posts, upcomingEvent, activeSponsor, topMonthlyArtists] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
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
  ]);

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
    <div className="space-y-8">
      {/* Top Spotlight Row: Release Night + Top 3 Monthly Wall Rank */}
      <section className="grid gap-5 lg:grid-cols-3">
        {/* Release Night Spotlight */}
        <div className="neon-card relative overflow-hidden rounded-2xl p-5 lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF1E8E]/50 bg-[#FF1E8E]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF6BB5]">
                <CalendarDays className="h-3.5 w-3.5" />
                Artist Release Night • Top 3 Monthly Reveal
              </div>
              {upcomingEvent ? (
                <>
                  <h1 className="font-graffiti text-xl text-white sm:text-2xl">
                    {upcomingEvent.title}
                  </h1>
                  <p className="text-sm text-zinc-300">{upcomingEvent.description}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-300">
                    <span className="inline-flex items-center gap-1 text-[#FFD400]">
                      <MapPin className="h-3.5 w-3.5" />
                      {upcomingEvent.venueName} ({upcomingEvent.city.name})
                    </span>
                    <span className="rounded-full bg-[#1F1F33] px-2.5 py-0.5 font-semibold">
                      Hosted by {upcomingEvent.sponsor.name}
                    </span>
                    <span className="text-[#00E5FF] font-semibold">
                      {upcomingEvent._count.rsvps} Attending • Door Prizes &amp; Giveaways
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="font-graffiti text-xl text-white sm:text-2xl">
                    Street Pulse: Urban Art Community
                  </h1>
                  <p className="text-sm text-zinc-300">
                    Post graffiti pieces, street photography, drop pins on the city map, rate 1–5
                    stars, and climb Wall Rank.
                  </p>
                </>
              )}
            </div>

            {upcomingEvent && (
              <Link
                href={`/events/${upcomingEvent.slug}`}
                className="shrink-0 rounded-xl bg-[#FF1E8E] px-4 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_20px_rgba(255,30,142,0.5)] transition hover:bg-[#ff3ca0]"
              >
                RSVP &amp; View Prizes
              </Link>
            )}
          </div>

          {upcomingEvent && upcomingEvent.artists.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#26263A] pt-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FFD400]">
                Featured Top 3 Artists:
              </span>
              {upcomingEvent.artists.map((entry) => (
                <Link
                  key={entry.user.handle}
                  href={`/u/${entry.user.handle}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400]/30 bg-[#181829] px-2.5 py-1 text-xs font-semibold text-white hover:border-[#FFD400]"
                >
                  <span className="text-[#FFD400]">#{entry.rank}</span>
                  <img
                    src={entry.user.avatarUrl}
                    alt={entry.user.displayName}
                    className="h-4 w-4 rounded-full"
                  />
                  @{entry.user.handle}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Mini Wall Rank + Active Sponsor */}
        <div className="flex flex-col gap-4">
          <div className="neon-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-[#FFD400]">
                <Trophy className="h-4 w-4" />
                Monthly Top Artists
              </h2>
              <Link
                href={citySlug !== "all" ? `/leaderboard?city=${citySlug}` : "/leaderboard"}
                className="text-xs font-semibold text-[#00E5FF] hover:underline"
              >
                Full Wall Rank →
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {topMonthlyArtists.entries.slice(0, 3).map((entry) => (
                <Link
                  key={entry.userId}
                  href={`/u/${entry.handle}`}
                  className="flex items-center justify-between rounded-xl bg-[#131320] px-3 py-2 hover:bg-[#1C1C2E]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-graffiti text-sm text-[#FFD400]">#{entry.rank}</span>
                    <img
                      src={entry.avatarUrl}
                      alt={entry.displayName}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-white">{entry.displayName}</p>
                      <p className="text-[11px] text-zinc-400">
                        {entry.metrics.avgStars?.toFixed(1) ?? "0.0"} ★ ({entry.metrics.ratingsReceived ?? 0} votes)
                      </p>
                    </div>
                  </div>
                  <Crown className="h-4 w-4 text-[#FF1E8E]" />
                </Link>
              ))}
            </div>
          </div>

          {activeSponsor && (
            <div className="neon-card rounded-2xl border-[#FFD400]/30 p-4">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#FFD400]">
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
                  className="h-11 w-11 rounded-xl border border-[#2A2A3F] object-cover"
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
                <p className="mt-2.5 rounded-lg bg-[#FFD400]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#FFD400]">
                  Top 10 Prize: {activeSponsor.contestRewards[0].title}
                </p>
              )}
              <Link
                href="/sponsors"
                className="mt-2.5 inline-block text-xs font-semibold text-[#00E5FF] hover:underline"
              >
                View Sponsors &amp; Top 10 Prizes →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#2A2A3F] bg-[#11111B] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildFilterUrl({ city: "all" })}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              citySlug === "all"
                ? "bg-[#FFD400] text-[#08080F]"
                : "bg-[#1A1A2B] text-zinc-300 hover:text-white"
            }`}
          >
            All Cities
          </Link>
          {cities.map((c) => (
            <Link
              key={c.id}
              href={buildFilterUrl({ city: c.slug })}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                citySlug === c.slug
                  ? "bg-[#FFD400] text-[#08080F]"
                  : "bg-[#1A1A2B] text-zinc-300 hover:text-white"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: "All Drops" },
            { key: "ARTIST_PIECE", label: POST_TYPE_META.ARTIST_PIECE.label },
            { key: "PHOTOGRAPH", label: POST_TYPE_META.PHOTOGRAPH.label },
            { key: "ARTIST_GRAPHIC", label: POST_TYPE_META.ARTIST_GRAPHIC.label },
          ].map((tab) => (
            <Link
              key={tab.key}
              href={buildFilterUrl({ type: tab.key })}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                postType === tab.key
                  ? "border-[#FF1E8E] bg-[#FF1E8E]/20 text-[#FF6BB5]"
                  : "border-[#2A2A3F] bg-[#171726] text-zinc-300 hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}

          <span className="mx-1 hidden h-4 w-px bg-[#2A2A3F] sm:inline-block" />

          {[
            { key: "recent", label: "Fresh", icon: Sparkles },
            { key: "top", label: "Top Rated", icon: Flame },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.key}
                href={buildFilterUrl({ sort: s.key })}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  sort === s.key
                    ? "bg-[#00E5FF]/20 text-[#4DF0FF]"
                    : "bg-[#171726] text-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {s.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Street Art & Photography Feed Grid */}
      {posts.length === 0 ? (
        <div className="neon-card rounded-2xl p-12 text-center">
          <p className="text-lg font-bold text-white">No street pieces match this filter yet.</p>
          <p className="mt-1 text-sm text-zinc-400">
            Be the first artist or photographer to drop a piece in this area.
          </p>
          <Link
            href="/submit"
            className="mt-4 inline-block rounded-xl bg-[#FF1E8E] px-5 py-2.5 text-sm font-bold text-white"
          >
            Drop a Piece
          </Link>
        </div>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </section>
      )}
    </div>
  );
}
