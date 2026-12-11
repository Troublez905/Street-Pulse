import {
  ArrowRight,
  Award,
  Camera,
  Crown,
  Gift,
  MessageSquareHeart,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { PageHeroBanner } from "@/components/SectionHeader";
import { RolePill } from "@/components/SiteHeader";
import { StreetAvatar } from "@/components/StreetAvatar";
import {
  LEADERBOARD_CATEGORIES,
  LEADERBOARD_PERIODS,
  type LeaderboardCategory,
  type LeaderboardPeriod,
} from "@/lib/constants";
import { getLeaderboard } from "@/lib/leaderboard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CATEGORY_COPY: Record<
  LeaderboardCategory,
  { title: string; slogan: string; badge: string; accent: string }
> = {
  ARTIST: {
    title: "Graffiti Artists",
    slogan: "Leave Your Mark.",
    badge: "Wall King",
    accent: "text-[#FF6BB5]",
  },
  PHOTOGRAPHER: {
    title: "Photographers",
    slogan: "Capture the Culture.",
    badge: "Street Lens",
    accent: "text-[#4DF0FF]",
  },
  REVIEWER: {
    title: "Reviewers",
    slogan: "Give Art a Voice.",
    badge: "Culture Voice",
    accent: "text-[#D8B4FE]",
  },
};

const CATEGORY_BANNER: Record<
  LeaderboardCategory,
  { src: string; tone: "pink" | "cyan" | "purple" }
> = {
  ARTIST: { src: "/brand/banners/wallranks-artists.webp", tone: "pink" },
  PHOTOGRAPHER: { src: "/brand/banners/wallranks-photographers.webp", tone: "cyan" },
  REVIEWER: { src: "/brand/banners/wallranks-reviewers.webp", tone: "purple" },
};

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; period?: string; city?: string }>;
}) {
  const params = await searchParams;
  const catParam = (params.category || "ARTIST").toUpperCase();
  const perParam = (params.period || "MONTHLY").toUpperCase();
  const citySlug = params.city || "all";

  const category: LeaderboardCategory = LEADERBOARD_CATEGORIES.includes(
    catParam as LeaderboardCategory
  )
    ? (catParam as LeaderboardCategory)
    : "ARTIST";

  const period: LeaderboardPeriod = LEADERBOARD_PERIODS.includes(
    perParam as LeaderboardPeriod
  )
    ? (perParam as LeaderboardPeriod)
    : "MONTHLY";

  const [cities, board] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    getLeaderboard({ category, period, citySlug }),
  ]);

  const catCopy = CATEGORY_COPY[category];
  const catBanner = CATEGORY_BANNER[category];
  const topScore = Math.max(...board.entries.map((entry) => entry.score), 1);

  function buildUrl(next: { category?: string; period?: string; city?: string }) {
    const q = new URLSearchParams();
    q.set("category", next.category ?? category);
    q.set("period", next.period ?? period);
    const c = next.city ?? citySlug;
    if (c && c !== "all") q.set("city", c);
    return `/leaderboard?${q.toString()}`;
  }

  const categoryTabs: Array<{ key: LeaderboardCategory; label: string; icon: typeof Crown }> = [
    { key: "ARTIST", label: "Artists", icon: Crown },
    { key: "PHOTOGRAPHER", label: "Photographers", icon: Camera },
    { key: "REVIEWER", label: "Reviewers", icon: MessageSquareHeart },
  ];

  const periodTabs: Array<{ key: LeaderboardPeriod; label: string }> = [
    { key: "WEEKLY", label: "Weekly" },
    { key: "MONTHLY", label: "Monthly" },
    { key: "YEARLY", label: "Yearly" },
  ];

  return (
    <div className="space-y-8">
      <PageHeroBanner
        kicker="Earn Your Rank. Own Your Legacy."
        title={`WALLRANKS // ${catCopy.title.toUpperCase()}`}
        description={`${catCopy.slogan} Switch Weekly, Monthly, and Yearly across Artists, Photographers, and Reviewers. Top 10 win Sponsor Rewards; Monthly Top 3 Artists headline Release Nights.`}
        imageSrc={catBanner.src}
        imageAlt={`Street Pulse WallRanks ${catCopy.title}`}
        tone={catBanner.tone}
        imageClassName="object-cover object-right opacity-55"
        rightSlot={
          <Link
            href="/events"
            className="pulse-btn-pink inline-block rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider"
          >
            View Release Nights →
          </Link>
        }
      />

      {/* Category, Period & City Switchers */}
      <div className="neon-card flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.key;
            return (
              <Link
                key={tab.key}
                href={buildUrl({ category: tab.key })}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition ${
                  active
                    ? "bg-[#FF008C] text-white shadow-[0_0_18px_rgba(255,0,140,0.5)]"
                    : "border border-[#2B2B38] bg-[#161622] text-zinc-300 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#2B2B38] bg-[#0D0D14] p-1">
            {periodTabs.map((p) => (
              <Link
                key={p.key}
                href={buildUrl({ period: p.key })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  period === p.key
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Link
              href={buildUrl({ city: "all" })}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                citySlug === "all"
                  ? "bg-[#00E5FF] text-[#0D0D10]"
                  : "bg-[#1A1A28] text-zinc-300"
              }`}
            >
              All Cities
            </Link>
            {cities.map((c) => (
              <Link
                key={c.id}
                href={buildUrl({ city: c.slug })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  citySlug === c.slug
                    ? "bg-[#00E5FF] text-[#0D0D10]"
                    : "bg-[#1A1A28] text-zinc-300"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Sponsor Prize Slot */}
      <section className="rounded-2xl border border-[#FFE600]/40 bg-gradient-to-r from-[#FFE600]/10 via-[#12121A] to-[#FF008C]/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#FFE600]/45 bg-[#FFE600]/15 text-[#FFE600]">
              <Gift className="h-4 w-4" />
            </span>
            <div>
              <p className="font-street text-xs font-bold uppercase tracking-wider text-[#FFE600]">
                Sponsor Prize Slot • {period} {catCopy.title}
              </p>
              <p className="text-[11px] text-zinc-400">
                Top 10 win partner gear &amp; cash pots. Monthly Top 3 Artists headline Release Nights.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/sponsors"
              className="rounded-lg border border-[#2B2B38] bg-[#14141C] px-3 py-1.5 text-[11px] font-bold text-zinc-300 transition hover:border-[#00E5FF]/50 hover:text-white"
            >
              Active Partners
            </Link>
            <Link
              href="/about#invest"
              className="inline-flex items-center gap-1 rounded-lg bg-[#FFE600] px-3 py-1.5 font-street text-[11px] font-extrabold uppercase tracking-wider text-[#0D0D10] transition hover:bg-[#fff04d]"
            >
              Sponsor Prize Slot
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {board.rewards.length > 0 ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {board.rewards.map((reward) => (
              <div
                key={reward.id}
                className="flex items-center gap-3 rounded-xl border border-[#FFE600]/25 bg-[#0E0E16]/95 p-3"
              >
                <img
                  src={reward.sponsorLogoUrl}
                  alt={reward.sponsorName}
                  className="h-11 w-11 rounded-lg border border-[#2B2B38] object-cover"
                />
                <div className="min-w-0">
                  <p className="font-street text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
                    {reward.rankRange} • {reward.sponsorName}
                    {reward.cityName ? ` (${reward.cityName})` : ""}
                  </p>
                  <p className="truncate text-sm font-bold text-white">{reward.title}</p>
                  <p className="line-clamp-1 text-xs text-zinc-400">{reward.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#FFE600]/35 bg-[#0D0D13]/80 px-4 py-2.5 text-xs">
            <span className="text-zinc-300">
              Open {period.toLowerCase()} prize slot for paint packs, apparel drops, or camera gear rewards.
            </span>
            <Link href="/about#invest" className="font-bold text-[#FFE600] hover:underline">
              Feature Your Brand Here →
            </Link>
          </div>
        )}
      </section>

      {/* Championship Top 3 Podium Stage */}
      {board.entries.length > 0 && (
        <section className="rounded-2xl border border-[#2B2B38] bg-gradient-to-b from-[#171724] via-[#101017] to-[#0C0C11] p-5 md:pt-8">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#FFE600]" />
              <h2 className="font-graffiti text-sm uppercase tracking-wider text-white">
                CHAMPIONSHIP PODIUM // {period}
              </h2>
            </div>
            <span className="font-street text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Top 3 WallRanks Leaders
            </span>
          </div>

          <div className="grid items-end gap-4 md:grid-cols-3">
            {board.entries.slice(0, 3).map((entry) => {
              const podiumOrder =
                entry.rank === 1
                  ? "md:order-2 md:-translate-y-3"
                  : entry.rank === 2
                  ? "md:order-1"
                  : "md:order-3";

              const cardTone =
                entry.rank === 1
                  ? "pulse-card-gold border-[#FFE600]/60 shadow-[0_0_32px_rgba(255,230,0,0.18)]"
                  : entry.rank === 2
                  ? "pulse-card-cyan border-[#00E5FF]/40"
                  : "pulse-card-pink border-[#FF008C]/45";

              return (
                <Link
                  key={entry.userId}
                  href={`/u/${entry.handle}`}
                  className={`relative flex flex-col items-center rounded-2xl p-6 text-center transition hover:-translate-y-1.5 ${podiumOrder} ${cardTone}`}
                >
                  {entry.rank === 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-3 inset-x-10 h-6 rounded-full bg-[#FFE600]/30 blur-xl"
                    />
                  )}
                  <span
                    className={`mb-3 rounded-full px-3.5 py-1 font-street text-xs font-extrabold uppercase tracking-wider ${
                      entry.rank === 1
                        ? "bg-[#FFE600] text-[#0D0D10] shadow-[0_0_16px_rgba(255,230,0,0.45)]"
                        : entry.rank === 2
                        ? "bg-[#00E5FF] text-[#0D0D10]"
                        : "bg-[#FF008C] text-white"
                    }`}
                  >
                    RANK #{entry.rank} {entry.rank === 1 ? `• ${catCopy.badge}` : ""}
                  </span>

                  <StreetAvatar
                    src={entry.avatarUrl}
                    alt={entry.displayName}
                    role={entry.role}
                    size="xl"
                    rank={entry.rank}
                    showCrown={entry.rank === 1}
                  />

                  <h3 className="mt-3.5 text-lg font-extrabold text-white">{entry.displayName}</h3>
                  <p className="text-xs text-zinc-400">
                    @{entry.handle} {entry.cityName ? `• ${entry.cityName}` : ""}
                  </p>
                  <div className="mt-2">
                    <RolePill role={entry.role} />
                  </div>

                  <p className="mt-4 font-graffiti text-2xl text-[#FFE600]">
                    {entry.score} <span className="font-street text-xs uppercase text-zinc-400">pts</span>
                  </p>

                  {category === "REVIEWER" ? (
                    <p className="mt-1 text-xs text-zinc-300">
                      {entry.metrics.ratingsGiven} reviews • {entry.metrics.reviewLikesReceived} likes (+
                      {entry.metrics.likeBonusPoints} bonus)
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-zinc-300">
                      {entry.metrics.avgStars?.toFixed(2)}★ avg ({entry.metrics.ratingsReceived} votes)
                    </p>
                  )}

                  {entry.isReleaseNightQualifier && (
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-[#FF008C]/40 bg-[#FF008C]/20 px-3 py-1 text-[11px] font-bold text-[#FF6BB5]">
                      <Award className="h-3.5 w-3.5" />
                      Release Night Wall Qualifier
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Styled Top 10 & Standings */}
      <section className="neon-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2B38] bg-[#12121B] px-5 py-3.5">
          <h2 className="font-graffiti text-sm uppercase tracking-wider text-white">
            TOP 10 &amp; STANDINGS — {period} ({board.entries.length})
          </h2>
          <span className="font-street text-[11px] font-bold uppercase tracking-wider text-[#00E5FF]">
            {catCopy.title} • {citySlug === "all" ? "All Cities" : citySlug}
          </span>
        </div>

        {board.entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            No ranked entries for this city and timeframe yet.
          </div>
        ) : (
          <div className="divide-y divide-[#222230]">
            {board.entries.map((entry) => {
              const rankText = String(entry.rank).padStart(2, "0");
              const pct = Math.max(8, Math.min(100, Math.round((entry.score / topScore) * 100)));
              const rankChipClass =
                entry.rank === 1
                  ? "border-[#FFE600] bg-[#FFE600] text-[#0D0D10] shadow-[0_0_12px_rgba(255,230,0,0.4)]"
                  : entry.rank === 2
                  ? "border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#4DF0FF]"
                  : entry.rank === 3
                  ? "border-[#FF008C]/60 bg-[#FF008C]/20 text-[#FF6BB5]"
                  : "border-[#2B2B38] bg-[#161622] text-zinc-300";

              return (
                <Link
                  key={entry.userId}
                  href={`/u/${entry.handle}`}
                  className="group flex flex-col gap-3 px-4 py-3.5 transition hover:bg-[#171724] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`font-street inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-extrabold tracking-wider ${rankChipClass}`}
                    >
                      {rankText}
                    </span>

                    <StreetAvatar
                      src={entry.avatarUrl}
                      alt={entry.displayName}
                      role={entry.role}
                      size="md"
                      rank={entry.rank}
                      showCrown={entry.rank === 1}
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-bold text-white transition group-hover:text-[#FFE600]">
                          {entry.displayName}
                        </p>
                        <RolePill role={entry.role} />
                        {entry.rank <= 10 && (
                          <span className="rounded bg-[#FFE600]/15 px-1.5 py-0.5 font-street text-[10px] font-bold uppercase tracking-wider text-[#FFE600]">
                            TOP 10
                          </span>
                        )}
                        {entry.isReleaseNightQualifier && (
                          <span className="rounded bg-[#FF008C]/20 px-1.5 py-0.5 font-street text-[10px] font-bold uppercase tracking-wider text-[#FF6BB5]">
                            Release Night
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        <span>@{entry.handle}</span>
                        <span>•</span>
                        <span>{entry.cityName || "Multi-City"}</span>
                        {category === "REVIEWER" ? (
                          <>
                            <span>•</span>
                            <span className="text-zinc-300">
                              {entry.metrics.ratingsGiven} ratings, {entry.metrics.detailedCritiques} critiques
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#942BFF]/20 px-2 py-0.5 text-[11px] font-bold text-[#E9D5FF]">
                              <ThumbsUp className="h-3 w-3" />
                              {entry.metrics.reviewLikesReceived} likes (+{entry.metrics.likeBonusPoints} pts)
                            </span>
                          </>
                        ) : (
                          <>
                            <span>•</span>
                            <span className="text-zinc-300">{entry.metrics.postsCount} drops</span>
                            <span>•</span>
                            <span className="font-bold text-[#FFE600]">
                              {entry.metrics.avgStars?.toFixed(2)}★
                            </span>
                            <span>({entry.metrics.ratingsReceived} votes)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 pl-12 sm:w-56 sm:justify-end sm:pl-0">
                    <div className="w-28 sm:w-32">
                      <div className="h-2 overflow-hidden rounded-full bg-[#1B1B28]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF008C] via-[#FFE600] to-[#00E5FF]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-street text-base font-extrabold text-[#00E5FF]">
                        {entry.score}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500">pts</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Transparent Scoring Rules & Achievement Badges */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#2B2B38] bg-[#101018] p-5 text-xs text-zinc-300">
          <h3 className="font-graffiti text-xs uppercase tracking-wider text-white">
            How WallRanks Is Scored
          </h3>
          <p className="mt-2">
            <span className="font-bold text-[#FF6BB5]">Graffiti Artists &amp; Photographers:</span>{" "}
            Uses a Bayesian weighted 1–5★ average (preventing single-vote gaming) combined with
            rated pieces and unique community reviewers within the selected Weekly, Monthly, or
            Yearly window.
          </p>
          <p className="mt-2">
            <span className="font-bold text-[#D8B4FE]">Reviewers:</span> Earns +2 pts per 1–5★
            rating, +5 pts for written critiques (25+ chars), and{" "}
            <span className="font-bold text-[#FFE600]">+4 bonus pts for every Like</span> other
            members give to their review.
          </p>
        </div>

        <div className="rounded-2xl border border-[#2B2B38] bg-[#101018] p-5 text-xs text-zinc-300">
          <h3 className="font-graffiti text-xs uppercase tracking-wider text-[#FFE600]">
            WallRanks Achievement Badges
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              "Wall King",
              "Street Lens",
              "Culture Voice",
              "Street Legend",
              "Wall Hunter",
              "Rising Star",
              "Top 10 Crew",
              "Release Night",
              "Sharp Eye",
              "City Champion",
            ].map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-[#FFE600]/35 bg-[#FFE600]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FFE600]"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
