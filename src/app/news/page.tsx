import { CalendarDays, Crown, Gift, MapPin, Newspaper, Store, Trophy } from "lucide-react";
import Link from "next/link";
import { getLeaderboard } from "@/lib/leaderboard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";

  const [events, rewards, monthlyArtists] = await Promise.all([
    prisma.releaseNightEvent.findMany({
      where: {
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
    prisma.contestReward.findMany({
      where: {
        isActive: true,
        ...(citySlug !== "all" ? { OR: [{ city: { slug: citySlug } }, { cityId: null }] } : {}),
      },
      include: { sponsor: true, city: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    getLeaderboard({ category: "ARTIST", period: "MONTHLY", citySlug }),
  ]);

  return (
    <div className="space-y-8">
      {/* Shared Hero Banner */}
      <section className="relative h-44 overflow-hidden rounded-2xl border border-[#2B2B38] bg-[#14141A] sm:h-52">
        <img
          src="/brand/ui/card-event-jam.webp"
          alt="Street Pulse News and Events"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/95 via-[#0D0D10]/80 to-transparent" />
        <div className="relative flex h-full flex-col justify-center p-6 sm:p-8">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FFE600]/50 bg-[#FFE600]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
            <Newspaper className="h-3.5 w-3.5" />
            The Streets Are Calling.
          </span>
          <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
            STREET PULSE NEWS &amp; DROPS
          </h1>
          <p className="mt-1 max-w-xl text-xs text-zinc-300 sm:text-sm">
            Upcoming Artist Release Nights, sponsor Top 10 contest prize drops, and Monthly
            WallRanks podium updates.
          </p>
        </div>
      </section>

      {/* Release Nights Announcements */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-graffiti text-lg text-white">
            <CalendarDays className="h-5 w-5 text-[#FF008C]" />
            ARTIST RELEASE NIGHTS
          </h2>
          <Link href="/events" className="text-xs font-bold text-[#00E5FF] hover:underline">
            All Events →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {events.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#FF008C] bg-[#14141A] p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-[#FF008C]/20 px-2.5 py-0.5 font-bold uppercase text-[#FF6BB5]">
                    {ev.status} • {ev.city.name}
                  </span>
                  <span className="text-zinc-400">
                    {new Date(ev.eventDate).toLocaleDateString("en-CA", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <h3 className="mt-2.5 text-lg font-extrabold text-white">{ev.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">{ev.description}</p>
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#FFE600]">
                  <MapPin className="h-3.5 w-3.5" />
                  {ev.venueName} • Hosted by {ev.sponsor.name} ({ev._count.rsvps} RSVPs)
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#262634] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {ev.artists.map((a) => (
                    <Link
                      key={a.user.handle}
                      href={`/u/${a.user.handle}`}
                      className="rounded-full bg-[#0D0D10] px-2.5 py-1 text-[11px] font-bold text-zinc-200 hover:text-[#FFE600]"
                    >
                      #{a.rank} @{a.user.handle}
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/events/${ev.slug}`}
                  className="pulse-btn-pink rounded-lg px-3.5 py-1.5 text-xs font-extrabold uppercase"
                >
                  RSVP &amp; Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sponsor Prize Drops */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-graffiti text-lg text-white">
            <Gift className="h-5 w-5 text-[#FFE600]" />
            SPONSORED PRIZE DROPS
          </h2>
          <Link href="/sponsors" className="text-xs font-bold text-[#00E5FF] hover:underline">
            Sponsor Hub →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {rewards.map((reward) => (
            <div
              key={reward.id}
              className="rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#FFE600] bg-[#14141A] p-4"
            >
              <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                <span className="inline-flex items-center gap-1 rounded bg-[#FFE600]/15 px-2 py-0.5 text-[#FFE600]">
                  <Store className="h-3 w-3" /> Sponsored
                </span>
                <span className="text-zinc-400">
                  {reward.period} • {reward.rankRange}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-white">{reward.title}</h3>
              <p className="mt-1 text-xs text-zinc-300">{reward.description}</p>
              <p className="mt-3 text-[11px] font-semibold text-[#00E5FF]">
                Partner: {reward.sponsor.name}
                {reward.city ? ` (${reward.city.name})` : ""}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Monthly Top 3 WallRanks Headline */}
      <section className="rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#00E5FF] bg-[#14141A] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-graffiti text-base text-white">
            <Trophy className="h-5 w-5 text-[#00E5FF]" />
            THIS MONTH&apos;S TOP 3 RELEASE NIGHT QUALIFIERS
          </h2>
          <Link
            href="/leaderboard?category=ARTIST&period=MONTHLY"
            className="text-xs font-bold text-[#FFE600] hover:underline"
          >
            Full WallRanks →
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {monthlyArtists.entries.slice(0, 3).map((entry) => (
            <Link
              key={entry.userId}
              href={`/u/${entry.handle}`}
              className="flex items-center gap-3 rounded-xl border border-[#2B2B38] bg-[#0D0D10] p-3 hover:border-[#00E5FF]"
            >
              <span className="font-graffiti text-lg text-[#FFE600]">#{entry.rank}</span>
              <img
                src={entry.avatarUrl}
                alt={entry.displayName}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{entry.displayName}</p>
                <p className="text-xs text-zinc-400">
                  {entry.score} pts • {entry.cityName || "Multi-City"}
                </p>
              </div>
              <Crown className="ml-auto h-4 w-4 text-[#FF008C]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
