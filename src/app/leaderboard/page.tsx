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

  function buildUrl(next: { category?: string; period?: string; city?: string }) {
    const q = new URLSearchParams();
    q.set("category", next.category ?? category);
    q.set("period", next.period ?? period);
    const c = next.city ?? citySlug;
    if (c && c !== "all") q.set("city", c);
    return `/leaderboard?${q.toString()}`;
  }

  const categoryTabs: Array<{ key: LeaderboardCategory; label: string; icon: typeof Crown }> = [
    { key: "ARTIST", label: "Graffiti Artists", icon: Crown },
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
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400]/50 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFD400]">
            <Trophy className="h-3.5 w-3.5" />
            Wall Rank Leaderboards
          </span>
          <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
            Street Pulse Wall Rank
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Switch Weekly, Monthly, and Yearly across Artists, Photographers, and Reviewers. Top 10
            earn Sponsor Rewards; Monthly Top 3 Artists headline Artist Release Nights.
          </p>
        </div>

        <Link
          href="/events"
          className="inline-flex items-center gap-2 rounded-xl border border-[#FF1E8E] bg-[#FF1E8E]/15 px-4 py-2 text-xs font-extrabold uppercase text-[#FF6BB5] hover:bg-[#FF1E8E]/25"
        >
          View Release Nights →
        </Link>
      </div>

      {/* Category, Period & City Switchers */}
      <div className="neon-card flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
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
                    ? "bg-[#FF1E8E] text-white shadow-[0_0_18px_rgba(255,30,142,0.5)]"
                    : "border border-[#2A2A3F] bg-[#161624] text-zinc-300 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>

        {/* Timeframe + City */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#2A2A3F] bg-[#0D0D17] p-1">
            {periodTabs.map((p) => (
              <Link
                key={p.key}
                href={buildUrl({ period: p.key })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  period === p.key
                    ? "bg-[#FFD400] text-[#08080F]"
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
                  ? "bg-[#00E5FF] text-[#08080F]"
                  : "bg-[#1A1A2B] text-zinc-300"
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
                    ? "bg-[#00E5FF] text-[#08080F]"
                    : "bg-[#1A1A2B] text-zinc-300"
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
        <section className="rounded-2xl border border-[#FFD400]/40 bg-[#FFD400]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FFD400]">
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
                className="flex items-center gap-3 rounded-xl border border-[#FFD400]/25 bg-[#0E0E18]/90 p-3"
              >
                <img
                  src={reward.sponsorLogoUrl}
                  alt={reward.sponsorName}
                  className="h-11 w-11 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#FFD400]">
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
              className={`neon-card relative flex flex-col items-center rounded-2xl p-6 text-center transition hover:-translate-y-1 ${
                entry.rank === 1 ? "border-[#FFD400]" : ""
              }`}
            >
              <span
                className={`mb-3 rounded-full px-3 py-1 font-graffiti text-xs ${
                  entry.rank === 1
                    ? "bg-[#FFD400] text-[#08080F]"
                    : entry.rank === 2
                    ? "bg-zinc-200 text-[#08080F]"
                    : "bg-[#CD7F32] text-white"
                }`}
              >
                RANK #{entry.rank}
              </span>
              <img
                src={entry.avatarUrl}
                alt={entry.displayName}
                className="h-20 w-20 rounded-full border-2 border-[#FF1E8E] object-cover"
              />
              <h3 className="mt-3 text-lg font-extrabold text-white">{entry.displayName}</h3>
              <p className="text-xs text-zinc-400">
                @{entry.handle} {entry.cityName ? `• ${entry.cityName}` : ""}
              </p>
              <div className="mt-2">
                <RolePill role={entry.role} />
              </div>

              <p className="mt-4 font-graffiti text-2xl text-[#FFD400]">{entry.score} pts</p>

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
                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#FF1E8E]/20 px-3 py-1 text-[11px] font-bold text-[#FF6BB5]">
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
        <div className="border-b border-[#2A2A3F] px-5 py-3.5">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Official {period} Top Standings ({board.entries.length})
          </h2>
        </div>

        {board.entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            No ranked entries for this city and timeframe yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#12121D] text-xs uppercase text-zinc-400">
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
                  <th className="px-4 py-3 text-right">Wall Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232336]">
                {board.entries.map((entry) => (
                  <tr key={entry.userId} className="hover:bg-[#19192A]">
                    <td className="px-4 py-3 font-graffiti text-base text-[#FFD400]">
                      #{entry.rank}
                      {entry.rank <= 10 && (
                        <span className="ml-2 rounded bg-[#FFD400]/15 px-1.5 py-0.5 font-sans text-[10px] font-bold text-[#FFD400]">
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
                          <p className="font-bold text-white hover:text-[#FFD400]">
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
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#A855F7]/20 px-2.5 py-0.5 text-xs font-bold text-[#E9D5FF]">
                            <ThumbsUp className="h-3 w-3" />
                            {entry.metrics.reviewLikesReceived} likes (+
                            {entry.metrics.likeBonusPoints} pts)
                          </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-zinc-200">{entry.metrics.postsCount}</td>
                        <td className="px-4 py-3 font-bold text-[#FFD400]">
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

      {/* Transparent Scoring Rules */}
      <section className="rounded-2xl border border-[#2A2A3F] bg-[#10101A] p-5 text-xs text-zinc-300">
        <h3 className="font-bold uppercase tracking-wider text-white">How Wall Rank Is Scored</h3>
        <div className="mt-2 grid gap-4 md:grid-cols-2">
          <p>
            <span className="font-bold text-[#FF6BB5]">Graffiti Artists &amp; Photographers:</span>{" "}
            Uses a Bayesian weighted 1–5★ average (preventing single-vote gaming) combined with rated
            pieces and unique community reviewers within the selected Weekly, Monthly, or Yearly window.
          </p>
          <p>
            <span className="font-bold text-[#D8B4FE]">Reviewers:</span> Earns +2 pts per 1–5★
            rating, +5 pts for substantive written critiques (25+ chars), and{" "}
            <span className="font-bold text-[#FFD400]">+4 bonus pts for every Like</span> other
            members give to their review.
          </p>
        </div>
      </section>
    </div>
  );
}
