import { Award, Camera, Crown, Gift, MessageSquareHeart, ThumbsUp, Trophy } from "lucide-react";
import Link from "next/link";
import { RolePill } from "@/components/SiteHeader";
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
      {/* WallRanks Illustrated Banner Header */}
      <section className="pulse-card-gold relative overflow-hidden rounded-2xl p-6">
        <img
          src="/brand/ui/card-trending-wall.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-cover opacity-20"
        />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFE600]/50 bg-[#FFE600]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFE600]">
              <Trophy className="h-3.5 w-3.5" />
              Earn Your Rank. Own Your Legacy.
            </span>
            <h1 className="mt-2 font-graffiti text-3xl text-white sm:text-4xl">
              WALLRANKS <span className={catCopy.accent}>// {catCopy.title}</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-300">
              <strong className="text-[#FFE600]">{catCopy.slogan}</strong> Switch Weekly, Monthly,
              and Yearly across Artists, Photographers, and Reviewers. Top 10 win Sponsor Rewards;
              Monthly Top 3 Artists headline Release Nights.
            </p>
          </div>

          <Link
            href="/events"
            className="pulse-btn-pink shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider"
          >
            View Release Nights →
          </Link>
        </div>
      </section>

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

      {/* Sponsored Top 10 Contest Rewards Strip */}
      {board.rewards.length > 0 && (
        <section className="rounded-2xl border border-[#FFE600]/40 bg-[#FFE600]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-graffiti text-xs uppercase tracking-wider text-[#FFE600]">
              <Gift className="h-4 w-4" />
              Sponsored {period} Top 10 Rewards
            </h2>
            <Link href="/sponsors" className="text-xs font-semibold text-white underline">
              Sponsor a Prize →
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {board.rewards.map((reward) => (
              <div
                key={reward.id}
                className="flex items-center gap-3 rounded-xl border border-[#FFE600]/25 bg-[#0E0E16]/90 p-3"
              >
                <img
                  src={reward.sponsorLogoUrl}
                  alt={reward.sponsorName}
                  className="h-11 w-11 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#FFE600]">
                    {reward.rankRange} • {reward.sponsorName}
                    {reward.cityName ? ` (${reward.cityName})` : ""}
                  </p>
                  <p className="text-sm font-bold text-white">{reward.title}</p>
                  <p className="text-xs text-zinc-400">{reward.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top 3 Podium */}
      {board.entries.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          {board.entries.slice(0, 3).map((entry) => (
            <Link
              key={entry.userId}
              href={`/u/${entry.handle}`}
              className={`relative flex flex-col items-center rounded-2xl p-6 text-center transition hover:-translate-y-1 ${
                entry.rank === 1 ? "pulse-card-gold" : "pulse-card-pink"
              }`}
            >
              <span
                className={`mb-3 rounded-full px-3 py-1 font-graffiti text-xs ${
                  entry.rank === 1
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : entry.rank === 2
                    ? "bg-zinc-200 text-[#0D0D10]"
                    : "bg-[#FF008C] text-white"
                }`}
              >
                RANK #{entry.rank} {entry.rank === 1 ? `• ${catCopy.badge}` : ""}
              </span>
              <img
                src={entry.avatarUrl}
                alt={entry.displayName}
                className="h-20 w-20 rounded-full border-2 border-[#FF008C] object-cover"
              />
              <h3 className="mt-3 text-lg font-extrabold text-white">{entry.displayName}</h3>
              <p className="text-xs text-zinc-400">
                @{entry.handle} {entry.cityName ? `• ${entry.cityName}` : ""}
              </p>
              <div className="mt-2">
                <RolePill role={entry.role} />
              </div>

              <p className="mt-4 font-graffiti text-2xl text-[#FFE600]">{entry.score} pts</p>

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
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#FF008C]/20 px-3 py-1 text-[11px] font-bold text-[#FF6BB5]">
                  <Award className="h-3.5 w-3.5" />
                  Release Night Wall Qualifier
                </span>
              )}
            </Link>
          ))}
        </section>
      )}

      {/* Full Ranked Table */}
      <section className="neon-card overflow-hidden rounded-2xl">
        <div className="border-b border-[#2B2B38] px-5 py-3.5">
          <h2 className="font-graffiti text-sm uppercase tracking-wider text-white">
            TOP 10 &amp; STANDINGS — {period} ({board.entries.length})
          </h2>
        </div>

        {board.entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            No ranked entries for this city and timeframe yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#121219] text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">City</th>
                  {category === "REVIEWER" ? (
                    <>
                      <th className="px-4 py-3">Ratings</th>
                      <th className="px-4 py-3">Critiques</th>
                      <th className="px-4 py-3">Review Likes Bonus</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-3">Posts</th>
                      <th className="px-4 py-3">Avg Rating</th>
                      <th className="px-4 py-3">Votes</th>
                    </>
                  )}
                  <th className="px-4 py-3 text-right">WallRanks Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232332]">
                {board.entries.map((entry) => (
                  <tr key={entry.userId} className="hover:bg-[#191926]">
                    <td className="px-4 py-3 font-graffiti text-base text-[#FFE600]">
                      #{entry.rank}
                      {entry.rank <= 10 && (
                        <span className="ml-2 rounded bg-[#FFE600]/15 px-1.5 py-0.5 font-sans text-[10px] font-bold text-[#FFE600]">
                          TOP 10
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/u/${entry.handle}`} className="flex items-center gap-3">
                        <img
                          src={entry.avatarUrl}
                          alt={entry.displayName}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-bold text-white hover:text-[#FFE600]">
                            {entry.displayName}
                          </p>
                          <p className="text-xs text-zinc-400">@{entry.handle}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-300">
                      {entry.cityName || "Multi-City"}
                    </td>
                    {category === "REVIEWER" ? (
                      <>
                        <td className="px-4 py-3 text-zinc-200">{entry.metrics.ratingsGiven}</td>
                        <td className="px-4 py-3 text-zinc-200">{entry.metrics.detailedCritiques}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#942BFF]/20 px-2.5 py-0.5 text-xs font-bold text-[#E9D5FF]">
                            <ThumbsUp className="h-3 w-3" />
                            {entry.metrics.reviewLikesReceived} likes (+
                            {entry.metrics.likeBonusPoints} pts)
                          </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-zinc-200">{entry.metrics.postsCount}</td>
                        <td className="px-4 py-3 font-bold text-[#FFE600]">
                          {entry.metrics.avgStars?.toFixed(2)} ★
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          {entry.metrics.ratingsReceived}
                        </td>
                      </>
                    )}
                    <td className="px-4 py-3 text-right font-extrabold text-[#00E5FF]">
                      {entry.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
