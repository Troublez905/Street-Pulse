import { Crown, ExternalLink, Gift, MapPin, Ticket } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventRsvpButton } from "@/components/EventRsvpButton";
import { StreetMap } from "@/components/StreetMap";
import { getAuthSession } from "@/lib/auth";
import { parseJsonArray } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getAuthSession();

  const event = await prisma.releaseNightEvent.findUnique({
    where: { slug },
    include: {
      city: true,
      sponsor: true,
      spot: {
        include: {
          posts: { select: { id: true, title: true, imageUrl: true, avgRating: true } },
        },
      },
      artists: {
        orderBy: { rank: "asc" },
        include: {
          user: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              avatarUrl: true,
              crewName: true,
              bio: true,
            },
          },
        },
      },
      _count: { select: { rsvps: true } },
      rsvps: session?.user?.id
        ? { where: { userId: session.user.id }, select: { ticketCode: true } }
        : false,
    },
  });

  if (!event) notFound();

  const doorPrizes = parseJsonArray(event.doorPrizesJson);
  const giveaways = parseJsonArray(event.giveawaysJson);
  const myTicketCode =
    Array.isArray(event.rsvps) && event.rsvps[0] ? event.rsvps[0].ticketCode : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="neon-card overflow-hidden rounded-2xl">
        <div className="relative h-64 bg-[#08080F] sm:h-80">
          <img
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12121D] via-[#12121D]/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <span className="rounded-full bg-[#FF1E8E] px-3 py-1 text-xs font-extrabold uppercase text-white">
              {event.city.name} • {event.monthKey} Reveal Party
            </span>
            <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
              {event.title}
            </h1>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="neon-card rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-white">About the Release Night</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">{event.description}</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#FFD400]/30 bg-[#141422] p-4">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase text-[#FFD400]">
                  <Ticket className="h-4 w-4" />
                  Door Prizes
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-zinc-200">
                  {doorPrizes.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#FFD400]">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#FF1E8E]/30 bg-[#141422] p-4">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase text-[#FF6BB5]">
                  <Gift className="h-4 w-4" />
                  Free Giveaways
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-zinc-200">
                  {giveaways.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#FF1E8E]">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Top 3 Artists Headlining */}
          <section className="neon-card rounded-2xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
              <Crown className="h-5 w-5 text-[#FFD400]" />
              Top 3 Artists Painting the Reveal Wall
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {event.artists.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/u/${entry.user.handle}`}
                  className="rounded-xl border border-[#2A2A3F] bg-[#12121D] p-4 text-center transition hover:border-[#FFD400]"
                >
                  <span className="inline-block rounded-full bg-[#FFD400] px-2.5 py-0.5 font-graffiti text-xs text-[#08080F]">
                    #{entry.rank}
                  </span>
                  <img
                    src={entry.user.avatarUrl}
                    alt={entry.user.displayName}
                    className="mx-auto mt-3 h-16 w-16 rounded-full border-2 border-[#FF1E8E] object-cover"
                  />
                  <p className="mt-2 font-bold text-white">{entry.user.displayName}</p>
                  <p className="text-xs text-zinc-400">@{entry.user.handle}</p>
                  {entry.user.crewName && (
                    <p className="mt-1 text-[11px] text-[#00E5FF]">{entry.user.crewName}</p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sidebar: RSVP + Venue Map */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="neon-card space-y-4 rounded-2xl p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
                Event Date &amp; Host
              </p>
              <p className="mt-1 text-base font-bold text-white">
                {new Date(event.eventDate).toLocaleString("en-CA", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-zinc-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD400]" />
                <span>
                  <strong className="text-white">{event.venueName}</strong>
                  <br />
                  {event.venueAddress}
                </span>
              </p>
            </div>

            <EventRsvpButton
              slug={event.slug}
              initialTicketCode={myTicketCode}
              initialCount={event._count.rsvps}
            />
          </div>

          {event.spot && (
            <div className="neon-card space-y-3 rounded-2xl p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Sanctioned Reveal Wall Location
              </p>
              <StreetMap
                centerLat={event.spot.lat}
                centerLng={event.spot.lng}
                zoom={15}
                spots={[
                  {
                    id: event.spot.id,
                    title: event.spot.title,
                    neighborhood: event.spot.neighborhood,
                    addressHint: event.spot.addressHint,
                    lat: event.spot.lat,
                    lng: event.spot.lng,
                    wallType: event.spot.wallType,
                    locationPrecision: event.spot.locationPrecision,
                    city: { slug: event.city.slug, name: event.city.name },
                    posts: event.spot.posts,
                  },
                ]}
                selectedSpotId={event.spot.id}
                heightClass="h-52"
              />
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${event.spot.lat},${event.spot.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#00E5FF] py-2 text-xs font-extrabold uppercase text-[#08080F]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Get Directions to Wall
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
