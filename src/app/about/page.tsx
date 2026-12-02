import { CalendarDays, MapPin, ShieldCheck, Store, Trophy } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AboutSiteInfoPage() {
  const [cities, userCount, postCount, spotCount] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.user.count(),
    prisma.post.count(),
    prisma.spot.count(),
  ]);

  return (
    <div className="space-y-8">
      {/* Split Hero: HTML Copy + Pure Muralist Artwork */}
      <section className="overflow-hidden rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#FF008C] bg-[#14141A]">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-3 p-6 sm:p-8 md:col-span-7">
            <span className="inline-block rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
              The Street Art Social Network
            </span>
            <h1 className="font-graffiti text-2xl text-white sm:text-4xl">
              ABOUT <span className="text-[#FF008C]">STREET PULSE</span>
            </h1>
            <p className="text-sm font-bold text-[#FFE600]">
              Where the Streets Come Alive. Create. Capture. Connect. Compete.
            </p>
            <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Street Pulse connects graffiti artists, street photographers, and community reviewers
              around positive, legal, and community-supported street art across Hamilton, Toronto,
              and Niagara Falls.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center">
              <div className="rounded-xl bg-[#0D0D10] p-3">
                <p className="font-graffiti text-lg text-white">{userCount}</p>
                <p className="text-[11px] text-zinc-400">Members</p>
              </div>
              <div className="rounded-xl bg-[#0D0D10] p-3">
                <p className="font-graffiti text-lg text-[#FFE600]">{postCount}</p>
                <p className="text-[11px] text-zinc-400">Pieces &amp; Shots</p>
              </div>
              <div className="rounded-xl bg-[#0D0D10] p-3">
                <p className="font-graffiti text-lg text-[#00E5FF]">{spotCount}</p>
                <p className="text-[11px] text-zinc-400">Mapped Walls</p>
              </div>
            </div>
          </div>

          <div className="h-56 md:col-span-5 md:h-full">
            <img
              src="/brand/ui/hero-muralist.webp"
              alt="Street Pulse Muralist"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#FFE600] bg-[#14141A] p-5">
          <Trophy className="h-6 w-6 text-[#FFE600]" />
          <h2 className="mt-3 font-graffiti text-base text-white">WALLRANKS RULES</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Separate Weekly, Monthly, and Yearly leaderboards for Artists, Photographers, and
            Reviewers. Artists and photographers are ranked using Bayesian weighted 1–5★ averages so
            single-vote spikes cannot game the board. Reviewers earn +2 pts per rating, +5 pts per
            written critique (25+ chars), and +4 bonus pts for every community Like.
          </p>
          <Link
            href="/leaderboard"
            className="mt-4 inline-block text-xs font-bold text-[#FFE600] hover:underline"
          >
            Open WallRanks →
          </Link>
        </div>

        <div className="rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#00E5FF] bg-[#14141A] p-5">
          <ShieldCheck className="h-6 w-6 text-[#00E5FF]" />
          <h2 className="mt-3 font-graffiti text-base text-white">SAFETY &amp; LEGAL WALLS</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Every uploaded image is stripped of private EXIF/GPS metadata automatically. Spots are
            tagged clearly as Legal Walls, Commissioned Murals, Sponsor Walls, or Street Sightings,
            with intersection-only precision options and anti-self-rating / anti-self-like rules.
          </p>
          <Link
            href="/map"
            className="mt-4 inline-block text-xs font-bold text-[#00E5FF] hover:underline"
          >
            Explore Street Map →
          </Link>
        </div>

        <div className="rounded-2xl border border-[#2B2B38] border-t-2 border-t-[#942BFF] bg-[#14141A] p-5">
          <Store className="h-6 w-6 text-[#942BFF]" />
          <h2 className="mt-3 font-graffiti text-base text-white">SPONSORS &amp; RELEASE NIGHTS</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Local art supply stores, streetwear shops, and venues sponsor Top 10 leaderboard prizes
            and host Monthly Artist Release Nights where the Top 3 Monthly Artists paint a
            sanctioned wall and celebrate with door prizes and giveaways.
          </p>
          <div className="mt-4 flex gap-4 text-xs font-bold">
            <Link href="/sponsors" className="text-[#D8B4FE] hover:underline">
              Become a Sponsor →
            </Link>
            <Link href="/events" className="text-[#FF6BB5] hover:underline">
              Release Nights →
            </Link>
          </div>
        </div>
      </section>

      {/* Starter Cities & Drop CTA */}
      <section className="grid items-center gap-5 md:grid-cols-12">
        <div className="rounded-2xl border border-[#2B2B38] bg-[#14141A] p-6 md:col-span-8">
          <h2 className="flex items-center gap-2 font-graffiti text-base text-white">
            <MapPin className="h-5 w-5 text-[#FFE600]" />
            ACTIVE LAUNCH CITIES ({cities.length})
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Starting locally across the Golden Horseshoe before expanding city by city.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {cities.map((c) => (
              <Link
                key={c.id}
                href={`/map?city=${c.slug}`}
                className="rounded-xl border border-[#2B2B38] bg-[#0D0D10] p-3.5 transition hover:border-[#FFE600]"
              >
                <p className="font-bold text-white">{c.name}</p>
                <p className="text-[11px] text-zinc-400">
                  {c.region}, {c.country}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2B2B38] bg-[#0D0D10] px-4 py-2 text-xs font-bold text-white hover:border-[#FF008C]"
            >
              <CalendarDays className="h-4 w-4 text-[#FF008C]" />
              View Upcoming Release Nights
            </Link>
          </div>
        </div>

        <Link
          href="/submit"
          className="block overflow-hidden rounded-2xl border border-[#FF008C]/50 transition hover:scale-[1.02] md:col-span-4"
        >
          <img
            src="/brand/ui/cta-spray-rep.webp"
            alt="Create. Share. Collab. Rep Your City."
            className="w-full object-cover"
          />
        </Link>
      </section>
    </div>
  );
}
