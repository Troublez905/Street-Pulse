import { Crown, MapPin, Store } from "lucide-react";
import Link from "next/link";
import { PageHeroBanner, SectionBanner } from "@/components/SectionHeader";
import { StreetAvatar } from "@/components/StreetAvatar";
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
      <PageHeroBanner
        kicker="The Streets Are Calling."
        title="STREET PULSE NEWS & DROPS"
        description="Upcoming Artist Release Nights, sponsor Top 10 contest prize drops, and Monthly WallRanks podium updates."
        imageSrc="/brand/banners/hero-critics-wall.webp"
        imageAlt="Street Pulse News and Events"
        tone="gold"
        imageClassName="object-cover object-right opacity-55"
      />

      {/* Release Nights Announcements */}
      <section className="space-y-4">
        <SectionBanner
          title="ARTIST RELEASE NIGHTS"
          tone="pink"
          actionHref="/events"
          actionLabel="All Events →"
        />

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
        <SectionBanner
          title="SPONSORED PRIZE DROPS"
          tone="gold"
          actionHref="/sponsors"
          actionLabel="Sponsor Hub →"
        />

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
      <section className="space-y-4">
        <SectionBanner
          title="THIS MONTH'S TOP 3 RELEASE NIGHT QUALIFIERS"
          tone="cyan"
          actionHref="/leaderboard?category=ARTIST&period=MONTHLY"
          actionLabel="Full WallRanks →"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          {monthlyArtists.entries.slice(0, 3).map((entry) => (
            <Link
              key={entry.userId}
              href={`/u/${entry.handle}`}
              className="neon-card flex items-center gap-3 rounded-xl p-3.5 hover:border-[#00E5FF]"
            >
              <StreetAvatar
                src={entry.avatarUrl}
                alt={entry.displayName}
                role={entry.role}
                size="sm"
                rank={entry.rank}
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
