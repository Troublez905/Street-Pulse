import { CalendarDays, Crown, Gift, MapPin, Ticket, Users } from "lucide-react";
import Link from "next/link";
import { parseJsonArray } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";

  const events = await prisma.releaseNightEvent.findMany({
    where: {
      ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
    },
    include: {
      city: true,
      sponsor: true,
      artists: {
        orderBy: { rank: "asc" },
        include: {
          user: {
            select: { handle: true, displayName: true, avatarUrl: true, crewName: true },
          },
        },
      },
      _count: { select: { rsvps: true } },
    },
    orderBy: { eventDate: "asc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF1E8E]/50 bg-[#FF1E8E]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF6BB5]">
            <CalendarDays className="h-3.5 w-3.5" />
            Monthly Top 3 Artist Showcase
          </span>
          <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
            Artist Release Nights
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">
            Every month, the Top 3 Wall Rank graffiti artists paint a sanctioned sponsor wall and
            host a community reveal party featuring door prizes and free giveaways.
          </p>
        </div>

        <Link
          href="/leaderboard?category=ARTIST&period=MONTHLY"
          className="rounded-xl border border-[#FFD400]/50 bg-[#FFD400]/10 px-4 py-2 text-xs font-extrabold uppercase text-[#FFD400]"
        >
          See Monthly Qualifiers →
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {events.map((event) => {
          const doorPrizes = parseJsonArray(event.doorPrizesJson);
          const giveaways = parseJsonArray(event.giveawaysJson);
          return (
            <article key={event.id} className="neon-card overflow-hidden rounded-2xl">
              <div className="relative h-52 bg-[#08080F]">
                <img
                  src={event.bannerUrl}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12121D] via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="rounded-full bg-[#FF1E8E] px-3 py-1 text-xs font-extrabold uppercase text-white">
                    {event.status}
                  </span>
                  <span className="rounded-full bg-[#08080F]/85 px-3 py-1 text-xs font-bold text-[#FFD400]">
                    {event.city.name}
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
                    {new Date(event.eventDate).toLocaleDateString("en-CA", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    • Hosted by {event.sponsor.name}
                  </p>
                  <h2 className="mt-1 font-graffiti text-xl text-white">{event.title}</h2>
                  <p className="mt-2 text-sm text-zinc-300">{event.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#FFD400]" />
                    {event.venueName} — {event.venueAddress}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#00E5FF]">
                    <Users className="h-4 w-4" />
                    {event._count.rsvps} RSVPs
                  </span>
                </div>

                {/* Top 3 Artists */}
                <div className="rounded-xl border border-[#2A2A3F] bg-[#12121D] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FFD400]">
                    <Crown className="h-3.5 w-3.5" />
                    Top 3 Featured Wall Artists
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {event.artists.map((a) => (
                      <Link
                        key={a.id}
                        href={`/u/${a.user.handle}`}
                        className="flex items-center gap-2 rounded-full border border-[#FFD400]/30 bg-[#1B1B2B] px-3 py-1 text-xs font-bold text-white hover:border-[#FFD400]"
                      >
                        <span className="text-[#FFD400]">#{a.rank}</span>
                        <img
                          src={a.user.avatarUrl}
                          alt={a.user.displayName}
                          className="h-5 w-5 rounded-full"
                        />
                        {a.user.displayName}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Door Prizes & Free Giveaways Preview */}
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-[#141422] p-3">
                    <p className="flex items-center gap-1.5 font-bold text-[#FFD400]">
                      <Ticket className="h-3.5 w-3.5" />
                      Door Prizes ({doorPrizes.length})
                    </p>
                    <p className="mt-1 line-clamp-2 text-zinc-300">{doorPrizes[0]}</p>
                  </div>
                  <div className="rounded-xl bg-[#141422] p-3">
                    <p className="flex items-center gap-1.5 font-bold text-[#FF6BB5]">
                      <Gift className="h-3.5 w-3.5" />
                      Free Giveaways ({giveaways.length})
                    </p>
                    <p className="mt-1 line-clamp-2 text-zinc-300">{giveaways[0]}</p>
                  </div>
                </div>

                <Link
                  href={`/events/${event.slug}`}
                  className="block w-full rounded-xl bg-[#FF1E8E] py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#ff3ca0]"
                >
                  Open Reveal Party &amp; RSVP
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
