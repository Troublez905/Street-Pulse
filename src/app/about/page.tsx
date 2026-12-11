import {
  CalendarDays,
  Gamepad2,
  MapPin,
  Newspaper,
  Rocket,
  ShieldCheck,
  Shirt,
  Sparkles,
  Store,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PageHeroBanner, SectionBanner } from "@/components/SectionHeader";
import { SponsorshipPackages } from "@/components/SponsorshipPackages";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const ROADMAP_PHASES = [
  {
    phase: "Phase 1",
    title: "Foundation & Core Stack",
    status: "LIVE v3.10",
    statusColor: "bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/40",
    items: [
      "Next.js App Router, TypeScript & Street Pulse Design System",
      "PostgreSQL + Prisma relational backend deployed on Vercel",
      "Google OAuth sign-in, custom avatar uploads & role onboarding",
    ],
  },
  {
    phase: "Phase 2",
    title: "Social Profiles, Ratings & Critiques",
    status: "LIVE v3.10",
    statusColor: "bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/40",
    items: [
      "Dedicated Artist, Photographer & Reviewer profiles",
      "1–5 star ratings, written critiques, comments & follow system",
      "Helpful Review Likes driving Reviewer bonus points",
    ],
  },
  {
    phase: "Phase 3",
    title: "Interactive Street Map & Wall Pinning",
    status: "LIVE v3.10",
    statusColor: "bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/40",
    items: [
      "Hamilton, Toronto & Niagara Falls interactive wall map",
      "EXIF/GPS privacy stripping & Legal/Sponsor/Intersection tags",
      "Multi-photo wall history & artist credit linking",
    ],
  },
  {
    phase: "Phase 4",
    title: "WallRanks Weekly / Monthly / Yearly",
    status: "LIVE v3.10",
    statusColor: "bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/40",
    items: [
      "Bayesian quality-weighted Artist & Photographer rankings",
      "Reviewer leaderboard powered by critiques + Helpful Likes",
      "Top 3 Monthly Artist Release Night qualifier tracking",
    ],
  },
  {
    phase: "Phase 5",
    title: "Tri-City Public Beta & Map Expansion",
    status: "LIVE v3.10",
    statusColor: "bg-[#22C55E]/20 text-[#86EFAC] border-[#22C55E]/40",
    items: [
      "Live dark-mode OpenStreetMap street tiles & neighborhood search",
      "Recruit founding Hamilton, Toronto & Niagara Falls crews",
      "Launch cloud R2/S3 media bucket for unlimited high-res galleries",
    ],
  },
  {
    phase: "Phase 6",
    title: "Sponsorships & Monthly Giveaways",
    status: "OPENING",
    statusColor: "bg-[#FF008C]/20 text-[#FF6BB5] border-[#FF008C]/40",
    items: [
      "Local art supply, clothing & streetwear brand partnerships",
      "Top 10 Leaderboard prize vouchers & monthly product drops",
      "Sponsor analytics, featured feed placements & map store pins",
    ],
  },
  {
    phase: "Phase 7",
    title: "Artist Release Nights & Reveal Parties",
    status: "UPCOMING",
    statusColor: "bg-[#00E5FF]/20 text-[#4DF0FF] border-[#00E5FF]/40",
    items: [
      "Monthly Top 3 Artists paint sanctioned sponsor walls live",
      "Community reveal parties with RSVP passes, door prizes & giveaways",
      "Permanent photo recaps linked directly to each painted wall",
    ],
  },
  {
    phase: "Phase 8",
    title: "Multi-City Expansion & Challenges",
    status: "PLANNED",
    statusColor: "bg-[#942BFF]/20 text-[#D8B4FE] border-[#942BFF]/40",
    items: [
      "Expand to St. Catharines, Burlington, Mississauga, Ottawa & Montreal",
      "Wall Battles, Street Missions, City Clash & Artist Commissions",
      "Wall History timelines, Lost Walls archive & Pulse Passport stamps",
    ],
  },
];

const TARGET_SUPPLY_BRANDS = [
  { name: "Loop Paints", code: "LOOP", accent: "#FF008C", specialty: "Acrylic Spray Paint" },
  { name: "Montana Colors", code: "MTN", accent: "#FF303F", specialty: "Hardcore & 94" },
  { name: "Montana Cans", code: "MNT", accent: "#FFE600", specialty: "Gold & Black" },
  { name: "Molotow", code: "MLT", accent: "#00E5FF", specialty: "Belton & Markers" },
  { name: "Krink", code: "KRK", accent: "#F5F5F5", specialty: "Mops & Drippers" },
  { name: "Dang Paint", code: "DANG", accent: "#FF008C", specialty: "High-Cover Cans" },
  { name: "Flame Blue", code: "FLM", accent: "#38BDF8", specialty: "Low Pressure" },
  { name: "1 Shot", code: "1ST", accent: "#FFE600", specialty: "Sign & Enamel" },
  { name: "On The Run", code: "OTR", accent: "#942BFF", specialty: "Flowpens & Inks" },
  { name: "Bombing Science", code: "BSCI", accent: "#FF303F", specialty: "Supply Hub" },
  { name: "Posca", code: "PSCA", accent: "#00E5FF", specialty: "Paint Markers" },
  { name: "Good Guy Alpha", code: "GGA", accent: "#22C55E", specialty: "Street Ink" },
  { name: "Graffiti Supply Store", code: "GSS", accent: "#FFE600", specialty: "Caps & Gear" },
  { name: "Death Black", code: "DBLK", accent: "#A1A1AA", specialty: "Deep Matte Black" },
  { name: "Graffiti Art High", code: "GAH", accent: "#FF008C", specialty: "Art Supplies" },
  { name: "Medium Touch", code: "MTCH", accent: "#942BFF", specialty: "Custom Caps" },
];

const TEAM_MEMBERS = [
  {
    name: "Trouble",
    role: "Founder • Engineering & Systems",
    accent: "border-t-[#FF008C]",
    bio: "Leads software engineering, platform architecture, product strategy, and community partnerships across Street Pulse and Branded Creations.",
  },
  {
    name: "Casper",
    role: "Co-Creator • Creative & Production",
    accent: "border-t-[#FFE600]",
    bio: "Drives creative direction, visual world-building, graffiti culture alignment, and multi-project production across games, art, and web.",
  },
  {
    name: "Bambi",
    role: "Creative Collaborator • Art & Style",
    accent: "border-t-[#00E5FF]",
    bio: "Contributes art direction, character sensibility, visual styling, and community perspective across Branded Creations initiatives.",
  },
  {
    name: "Roots",
    role: "Creative Collaborator • Culture & Lore",
    accent: "border-t-[#942BFF]",
    bio: "Grounds the crew in authentic street culture, storytelling, community outreach, and street-level creative concepts.",
  },
];

const STUDIO_PROJECTS = [
  {
    name: "Crown Capz — Street Art Battlegrounds",
    type: "Game",
    accent: "text-[#FFE600] border-[#FFE600]/40",
    desc: "30-stage street-art battleground game across 6 urban districts featuring the Living Graffiti Tools.",
  },
  {
    name: "Dope Boyz — Street Shooters",
    type: "Game",
    accent: "text-[#FF303F] border-[#FF303F]/40",
    desc: "Urban action street shooter project in development under Branded Creations.",
  },
  {
    name: "404 Kidz",
    type: "NFT & Street Art Collectibles",
    accent: "text-[#FF6BB5] border-[#FF008C]/40",
    desc: "Graffiti character collectibles, apparel concepts, and community culture rooted in urban art.",
  },
  {
    name: "Trouble's Trading",
    type: "Crypto News & Market Site",
    accent: "text-[#00E5FF] border-[#00E5FF]/40",
    desc: "Crypto news, futures market commentary, and trading resources hub.",
  },
];

export default async function AboutSiteInfoPage() {
  const [cities, userCount, postCount, spotCount] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.user.count(),
    prisma.post.count(),
    prisma.spot.count(),
  ]);

  return (
    <div className="space-y-10">
      {/* 1. Split Hero Banner */}
      <PageHeroBanner
        kicker="Site Info • Roadmap • Sponsor & Investor Hub"
        title="ABOUT STREET PULSE"
        description="Where the Streets Come Alive. Create. Capture. Connect. Compete. A positive, legal-wall-focused social hub uniting graffiti artists, photographers, reviewers, and local businesses."
        imageSrc="/brand/ui/hero-muralist.webp"
        imageAlt="Street Pulse Muralist"
        tone="pink"
        rightSlot={
          <div className="flex flex-col items-end gap-3">
            <img
              src="/brand/ui/official-seal.webp"
              alt="Street Pulse Official Seal"
              className="h-16 w-16 shrink-0 rounded-full border border-[#FFE600]/40 object-contain"
            />
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[#2B2B38] bg-[#0D0D10]/90 px-3.5 py-2.5">
                <p className="font-street text-lg font-extrabold text-white">{userCount}</p>
                <p className="text-[10px] uppercase text-zinc-400">Members</p>
              </div>
              <div className="rounded-xl border border-[#2B2B38] bg-[#0D0D10]/90 px-3.5 py-2.5">
                <p className="font-street text-lg font-extrabold text-[#FFE600]">{postCount}</p>
                <p className="text-[10px] uppercase text-zinc-400">Pieces</p>
              </div>
              <div className="rounded-xl border border-[#2B2B38] bg-[#0D0D10]/90 px-3.5 py-2.5">
                <p className="font-street text-lg font-extrabold text-[#00E5FF]">{spotCount}</p>
                <p className="text-[10px] uppercase text-zinc-400">Walls</p>
              </div>
            </div>
          </div>
        }
      />

      {/* 2. Core Site Pillars (WallRanks, Safety, Release Nights) */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="pulse-card-gold rounded-2xl p-5">
          <Trophy className="h-6 w-6 text-[#FFE600]" />
          <h2 className="mt-3 font-graffiti text-base text-white">WALLRANKS SYSTEM</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Weekly, Monthly, and Yearly leaderboards for Artists, Photographers, and Reviewers.
            Artists &amp; photographers use Bayesian weighted 1–5★ averages; reviewers earn +2 pts
            per rating, +5 pts per critique (25+ chars), and +4 bonus pts per Helpful Like.
          </p>
          <Link
            href="/leaderboard"
            className="font-street mt-4 inline-block text-xs font-bold uppercase text-[#FFE600] hover:underline"
          >
            Open WallRanks →
          </Link>
        </div>

        <div className="pulse-card-cyan rounded-2xl p-5">
          <ShieldCheck className="h-6 w-6 text-[#00E5FF]" />
          <h2 className="mt-3 font-graffiti text-base text-white">POSITIVE &amp; LEGAL WALLS</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Built to elevate street art in a positive, legal, community-supported light. Every upload
            automatically strips EXIF/GPS metadata, separates Legal/Commissioned/Sponsor walls, and
            keeps real user emails private behind public handles.
          </p>
          <Link
            href="/map"
            className="font-street mt-4 inline-block text-xs font-bold uppercase text-[#00E5FF] hover:underline"
          >
            Explore Street Map →
          </Link>
        </div>

        <div className="pulse-card-pink rounded-2xl p-5">
          <CalendarDays className="h-6 w-6 text-[#FF008C]" />
          <h2 className="mt-3 font-graffiti text-base text-white">RELEASE NIGHTS</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Each month, the Top 3 Monthly Artists paint a sanctioned host wall at a sponsoring local
            business and celebrate with a reveal party, RSVP passes, door prizes, and free community
            giveaways.
          </p>
          <Link
            href="/events"
            className="font-street mt-4 inline-block text-xs font-bold uppercase text-[#FF6BB5] hover:underline"
          >
            See Release Nights →
          </Link>
        </div>
      </section>

      {/* 3. Site Roadmap Section */}
      <section className="space-y-4" id="roadmap">
        <SectionBanner
          title="STREET PULSE SITE ROADMAP"
          subtitle="Where we are live today (v3.10) and what we are building next across Hamilton, Toronto, Niagara Falls, and beyond."
          tone="cyan"
          actionHref="/news"
          actionLabel="Latest Updates →"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP_PHASES.map((step) => (
            <div
              key={step.phase}
              className="neon-card flex flex-col justify-between rounded-2xl p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-street text-xs font-extrabold uppercase text-zinc-400">
                    {step.phase}
                  </span>
                  <span
                    className={`font-street rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${step.statusColor}`}
                  >
                    {step.status}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-extrabold text-white">{step.title}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-300">
                  {step.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Rocket className="mt-0.5 h-3 w-3 shrink-0 text-[#00E5FF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Investing, Sponsorship Packages & Clothing/Product Promotions */}
      <section className="space-y-5" id="invest">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src="/brand/ui/founding-hamilton-partner.webp"
            alt="Founding Hamilton Partner Seal"
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div className="flex-1">
            <SectionBanner
              title="INVESTING & SPONSORSHIP PACKAGES"
              subtitle="Partner with Street Pulse at ground level — Monthly or Yearly plans for local storefronts, clothing labels, and art supply brands."
              tone="gold"
              actionHref="/sponsors"
              actionLabel="Active Sponsors →"
            />
          </div>
        </div>

        <SponsorshipPackages />

        {/* Clothing & Product Promotions Callout */}
        <div className="pulse-card-pink grid gap-5 rounded-2xl p-6 md:grid-cols-12 md:items-center">
          <div className="space-y-2 md:col-span-8">
            <span className="font-street inline-flex items-center gap-1.5 rounded-full border border-[#FF008C]/50 bg-[#FF008C]/15 px-3 py-0.5 text-[11px] font-bold uppercase text-[#FF6BB5]">
              <Shirt className="h-3.5 w-3.5" />
              Clothing &amp; Product Promotions Wanted
            </span>
            <h3 className="font-graffiti text-xl text-white">
              PROMOTE YOUR APPAREL, PAINT, CAPS, OR GEAR
            </h3>
            <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
              We are actively looking for streetwear brands, hoodie/tee labels, skate shops, camera
              stores, and graffiti supply makers to run monthly product giveaways, Top 10 WallRanks
              prize packs, custom artist-collab capsules, and Release Night merch booths. You can
              sponsor with cash tiers or contribute product packs directly into our community
              prize pool.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:col-span-4">
            <Link
              href="/sponsors"
              className="pulse-btn-pink rounded-xl py-2.5 text-center text-xs font-extrabold uppercase"
            >
              Submit Brand Inquiry →
            </Link>
            <a
              href="mailto:troublegolden905@gmail.com?subject=Street%20Pulse%20Clothing%20%2F%20Product%20Promo"
              className="rounded-xl border border-[#2B2B38] bg-[#0D0D10] py-2.5 text-center text-xs font-bold text-white hover:border-[#FFE600]"
            >
              Email troublegolden905@gmail.com
            </a>
          </div>
        </div>
      </section>

      {/* 5. Graffiti & Spray Paint Supply Brands We Are Reaching Out To */}
      <section className="space-y-4" id="supply-brands">
        <SectionBanner
          title="SUPPLY BRANDS WE ARE REACHING OUT TO"
          subtitle="Respected graffiti paint, marker, and art supply makers we admire and are inviting to join our founding prize & sponsor ecosystem."
          tone="pink"
        />

        <p className="rounded-xl border border-[#2B2B38] bg-[#101018] px-4 py-2.5 text-[11px] text-zinc-400">
          Outreach Wishlist Notice: The brands listed below represent graffiti supply and spray
          paint companies Street Pulse is actively contacting for founding sponsorships and prize
          collaborations. Listing here does not indicate an active endorsement or partnership until
          officially confirmed in our{" "}
          <Link href="/sponsors" className="text-[#00E5FF] underline">
            Active Sponsors Directory
          </Link>
          .
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {TARGET_SUPPLY_BRANDS.map((brand) => (
            <div
              key={brand.name}
              className="neon-card flex flex-col items-center justify-between rounded-2xl p-3 text-center transition hover:-translate-y-0.5 hover:border-[#FFE600]/60"
            >
              {/* Stylized Street Emblem Mark */}
              <svg
                viewBox="0 0 88 52"
                className="h-12 w-full"
                aria-label={`${brand.name} emblem`}
              >
                <rect
                  x="2"
                  y="2"
                  width="84"
                  height="48"
                  rx="10"
                  fill="#0D0D10"
                  stroke={brand.accent}
                  strokeWidth="2.2"
                />
                <path
                  d="M8 42 L80 42"
                  stroke={brand.accent}
                  strokeOpacity="0.35"
                  strokeWidth="2"
                />
                <text
                  x="44"
                  y="31"
                  textAnchor="middle"
                  fill={brand.accent}
                  fontSize="16"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  {brand.code}
                </text>
              </svg>
              <p className="mt-2 text-xs font-extrabold text-white">{brand.name}</p>
              <p className="text-[10px] text-zinc-400">{brand.specialty}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. About Branded Creations Bio & Studio Projects */}
      <section className="space-y-5" id="branded-creations">
        <SectionBanner
          title="ABOUT BRANDED CREATIONS"
          subtitle="Independent creative studio & collective behind Street Pulse, building games, collectibles, urban art platforms, and media."
          tone="purple"
        />

        <div className="neon-card rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-3xl space-y-2">
              <span className="font-street inline-flex items-center gap-1.5 rounded-full border border-[#942BFF]/50 bg-[#942BFF]/15 px-3 py-0.5 text-[11px] font-bold uppercase text-[#D8B4FE]">
                <Sparkles className="h-3.5 w-3.5" />
                Branded Creations Studio &amp; Crew
              </span>
              <h3 className="font-graffiti text-xl text-white sm:text-2xl">
                BUILT BY TROUBLE, CASPER, BAMBI &amp; ROOTS
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300 sm:text-sm">
                Branded Creations is an independent multidisciplinary creative collective uniting{" "}
                <strong className="text-white">Trouble</strong>,{" "}
                <strong className="text-white">Casper</strong>,{" "}
                <strong className="text-white">Bambi</strong>, and{" "}
                <strong className="text-white">Roots</strong>. Together, the team builds
                community-driven software, urban-themed video games, graffiti character art,
                digital collectibles, and real-world creative hubs across Southern Ontario. While
                Street Pulse keeps its own standalone brand and platform identity, it shares our
                commitment to uplifting authentic street art and creator culture.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-[#2B2B38] bg-[#0D0D10] p-4 text-xs text-zinc-300">
              <p className="font-street font-bold uppercase text-[#FFE600]">Studio Contact</p>
              <p className="mt-1">troublegolden905@gmail.com</p>
              <p>365-324-6266</p>
            </div>
          </div>

          {/* Core Team Cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className={`rounded-2xl border border-[#2B2B38] border-t-4 bg-[#101018] p-4 ${member.accent}`}
              >
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#FFE600]" />
                  <h4 className="font-graffiti text-base text-white">{member.name}</h4>
                </div>
                <p className="font-street mt-0.5 text-[11px] font-bold uppercase text-[#00E5FF]">
                  {member.role}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">{member.bio}</p>
              </div>
            ))}
          </div>

          {/* Other Branded Creations Projects */}
          <div className="mt-6 border-t border-[#262634] pt-5">
            <p className="font-street mb-3 text-xs font-extrabold uppercase tracking-wider text-zinc-300">
              Branded Creations Ecosystem Projects
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STUDIO_PROJECTS.map((proj) => (
                <div
                  key={proj.name}
                  className="rounded-xl border border-[#2B2B38] bg-[#0D0D10] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-street rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${proj.accent}`}
                    >
                      {proj.type}
                    </span>
                    {proj.type === "Game" ? (
                      <Gamepad2 className="h-4 w-4 text-zinc-400" />
                    ) : proj.type.includes("Crypto") ? (
                      <Newspaper className="h-4 w-4 text-zinc-400" />
                    ) : (
                      <Store className="h-4 w-4 text-zinc-400" />
                    )}
                  </div>
                  <h5 className="mt-2 text-sm font-extrabold text-white">{proj.name}</h5>
                  <p className="mt-1 text-xs text-zinc-400">{proj.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Launch Cities & Drop CTA */}
      <section className="grid items-center gap-5 md:grid-cols-12">
        <div className="neon-card rounded-2xl p-6 md:col-span-8">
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
