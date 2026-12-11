import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Crown,
  Gift,
  Mail,
  MapPin,
  MessageSquareHeart,
  Phone,
  ShieldCheck,
  Store,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PrintMediaKitButton } from "@/components/PrintMediaKitButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MEDIA_KIT_PACKAGES = [
  {
    name: "Community Sponsor",
    badge: "Tier 1 • Starter",
    monthlyPrice: "$299 CAD/mo",
    yearlyPrice: "$2,990 CAD/yr (2 months free)",
    accent: "border-t-[#00E5FF]",
    summary: "Ideal for local shops, skate stores, and neighborhood businesses backing local art.",
    includes: [
      "Verified Sponsor Profile in the Street Pulse Directory",
      "Gold storefront pin on the Interactive Street Map",
      "City-targeted exposure across Hamilton, Toronto, or Niagara Falls",
      "Direct website, Instagram, and storefront address links",
      "Official Founding Sponsor badge on your listing",
    ],
  },
  {
    name: "Street Supporter",
    badge: "Tier 2 • Popular Local",
    monthlyPrice: "$449 CAD/mo",
    yearlyPrice: "$4,490 CAD/yr (2 months free)",
    accent: "border-t-[#FFE600]",
    summary: "Built for clothing brands, spray shops, and galleries promoting gear and drops.",
    includes: [
      "Everything in Tier 1 Community Sponsor",
      "Featured Sponsor card rotation on the Home Feed",
      "Monthly product or clothing drop promotion in News & Drops",
      "Tracked store banner & outbound click reporting",
      "Top 10 contest prize slot tie-ins & storefront promotion",
    ],
  },
  {
    name: "Wall Champion",
    badge: "Tier 3 • WallRanks",
    monthlyPrice: "$699 CAD/mo",
    yearlyPrice: "$6,990 CAD/yr (2 months free)",
    accent: "border-t-[#FF008C]",
    summary: "Own a WallRanks category prize strip and get constant visibility among top creators.",
    includes: [
      "Everything in Tier 2 Street Supporter",
      "Branded Top 10 Prize Banner on WallRanks (Weekly, Monthly, or Yearly)",
      "Co-branded winner announcements across Artists, Photographers, or Reviewers",
      "Priority placement in Street Pulse updates & Creator Directory",
      "50% off 3-Month Launch Special available ($1,048.50 CAD total)",
    ],
  },
  {
    name: "City Takeover",
    badge: "Tier 4 • Release Night",
    monthlyPrice: "$999 CAD/mo",
    yearlyPrice: "$9,990 CAD/yr (2 months free)",
    accent: "border-t-[#942BFF]",
    summary: "Headline our Monthly Artist Release Night and bring the top 3 artists live to your wall.",
    includes: [
      "Everything in Tier 3 Wall Champion",
      "Host the Monthly Top 3 Artist Release Night reveal at your wall or venue",
      "Sanctioned Sponsor Wall pin on the permanent Street Map",
      "Door-prize raffle & limited collab merch showcase at the reveal party",
      "50% off 3-Month Launch Special available ($1,498.50 CAD total)",
    ],
  },
];

const PLACEMENT_INVENTORY = [
  {
    title: "Interactive Street Map Store Pins",
    desc: "Dedicated gold store pins directly inside Hamilton, Toronto, and Niagara Falls wall maps with storefront address and one-tap directions.",
    icon: MapPin,
    color: "text-[#00E5FF]",
  },
  {
    title: "Homepage Top 5 & Leaderboard Prize Slots",
    desc: "Featured Sponsor Prize Slots attached directly to Weekly, Monthly, and Yearly WallRanks boards across Artists, Photographers, and Reviewers.",
    icon: Trophy,
    color: "text-[#FFE600]",
  },
  {
    title: "Home Feed & News Drop Spotlight",
    desc: "Persistent partner card rotation on the landing feed plus featured clothing, spray-paint, and store giveaway callouts.",
    icon: Store,
    color: "text-[#FF6BB5]",
  },
  {
    title: "Monthly Top 3 Artist Release Nights",
    desc: "In-person reveal parties bringing the month's Top 3 Artists, local photographers, and fans directly to a sponsoring business wall or venue.",
    icon: CalendarDays,
    color: "text-[#D8B4FE]",
  },
];

export default async function MediaKitPage() {
  const [cities, userCount, postCount, spotCount, activeSponsorCount] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.user.count(),
    prisma.post.count(),
    prisma.spot.count(),
    prisma.sponsor.count({ where: { status: "ACTIVE" } }),
  ]);

  return (
    <div className="space-y-8">
      {/* Executive Header */}
      <section className="pulse-card-pink print-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#FFE600]/45 bg-[#FFE600]/15 px-3 py-0.5 font-street text-[11px] font-extrabold uppercase tracking-widest text-[#FFE600]">
                Sponsor &amp; Partner Media Kit • v3.10
              </span>
              <span className="rounded-full border border-[#2B2B38] bg-[#101018] px-3 py-0.5 font-street text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Branded Creations
              </span>
            </div>
            <h1 className="font-graffiti text-3xl text-white sm:text-4xl">
              STREET PULSE <span className="text-[#FFE600]">PARTNERSHIP DECK</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-200">
              Where the Streets Come Alive. Create. Capture. Connect. Compete. Street Pulse unites
              graffiti muralists, street photographers, community reviewers, and local businesses
              around sanctioned public art, interactive city wall maps, and live Release Nights.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <MapPin className="h-3.5 w-3.5 text-[#00E5FF]" />
                Launch Markets: {cities.map((c) => c.name).join(" • ") || "Hamilton • Toronto • Niagara Falls"}
              </span>
              <span>•</span>
              <span className="text-[#FFE600]">Direct: troublegolden905@gmail.com • 365-324-6266</span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <img
              src="/brand/ui/official-seal.webp"
              alt="Street Pulse Official Seal"
              className="h-20 w-20 shrink-0 rounded-full border border-[#FFE600]/40 object-contain"
            />
            <PrintMediaKitButton />
            <Link
              href="/sponsors"
              className="print-hide text-xs font-bold text-[#00E5FF] hover:underline"
            >
              View Live Sponsors Directory →
            </Link>
          </div>
        </div>

        {/* Live Platform Snapshot */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#2B2B38] pt-5 sm:grid-cols-4">
          <div className="print-card rounded-xl border border-[#2B2B38] bg-[#101018] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Users className="h-3.5 w-3.5 text-[#FF008C]" />
              Registered Members
            </p>
            <p className="mt-1 font-street text-2xl font-extrabold text-white">{userCount}</p>
          </div>
          <div className="print-card rounded-xl border border-[#2B2B38] bg-[#101018] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Camera className="h-3.5 w-3.5 text-[#00E5FF]" />
              Pieces &amp; Street Shots
            </p>
            <p className="mt-1 font-street text-2xl font-extrabold text-white">{postCount}</p>
          </div>
          <div className="print-card rounded-xl border border-[#2B2B38] bg-[#101018] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-[#FFE600]" />
              Mapped Mural Walls
            </p>
            <p className="mt-1 font-street text-2xl font-extrabold text-white">{spotCount}</p>
          </div>
          <div className="print-card rounded-xl border border-[#2B2B38] bg-[#101018] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Store className="h-3.5 w-3.5 text-[#22C55E]" />
              Active Partners
            </p>
            <p className="mt-1 font-street text-2xl font-extrabold text-white">{activeSponsorCount}</p>
          </div>
        </div>
      </section>

      {/* Audience Roles Breakdown */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="neon-card print-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#FF6BB5]">
            <Crown className="h-4 w-4" />
            <h2 className="font-street text-xs font-extrabold uppercase tracking-wider">
              Graffiti &amp; Mural Artists
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Active creators buying spray paint, caps, markers, and apparel while competing on
            Weekly, Monthly, and Yearly WallRanks to qualify for Top 3 Artist Release Nights.
          </p>
        </div>

        <div className="neon-card print-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#4DF0FF]">
            <Camera className="h-4 w-4" />
            <h2 className="font-street text-xs font-extrabold uppercase tracking-wider">
              Street Photographers
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Visual storytellers exploring neighborhoods on the Street Map, shooting pieces, crediting
            muralists, and seeking camera gear, film developing, and fine-art print sponsors.
          </p>
        </div>

        <div className="neon-card print-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#D8B4FE]">
            <MessageSquareHeart className="h-4 w-4" />
            <h2 className="font-street text-xs font-extrabold uppercase tracking-wider">
              Culture Reviewers &amp; Fans
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Local supporters who rate drops 1 to 5 stars, write detailed critiques, attend Release
            Nights, and redeem sponsor door prizes, coffee vouchers, and shop discounts.
          </p>
        </div>
      </section>

      {/* Sponsor Placement Inventory */}
      <section className="space-y-4">
        <h2 className="font-graffiti text-lg text-[#FFE600]">SPONSOR PLACEMENT INVENTORY</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {PLACEMENT_INVENTORY.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="neon-card print-card rounded-2xl p-5">
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-5 w-5 shrink-0 ${item.color}`} />
                  <h3 className="font-street text-sm font-extrabold uppercase text-white">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Sponsorship Packages (Printable Matrix) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-graffiti text-lg text-white">4 SPONSORSHIP PACKAGES</h2>
            <p className="text-xs text-zinc-400">
              Available on flexible Monthly or Yearly (2 months free) commitments.
            </p>
          </div>
          <span className="font-street text-xs font-bold uppercase text-[#FFE600]">
            All Prices in CAD
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MEDIA_KIT_PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className={`neon-card print-card rounded-2xl border-t-4 p-5 ${pkg.accent}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-street text-[10px] font-bold uppercase tracking-wider text-[#FFE600]">
                    {pkg.badge}
                  </span>
                  <h3 className="font-graffiti text-lg text-white">{pkg.name}</h3>
                </div>
                <div className="text-right">
                  <p className="font-street text-lg font-extrabold text-[#FFE600]">
                    {pkg.monthlyPrice}
                  </p>
                  <p className="text-[11px] font-semibold text-[#00E5FF]">{pkg.yearlyPrice}</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-zinc-300">{pkg.summary}</p>
              <ul className="mt-3 space-y-1.5 border-t border-[#252534] pt-3 text-xs text-zinc-200">
                {pkg.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Placement Mockups */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-graffiti text-lg text-white">WHERE YOUR BRAND APPEARS</h2>
            <p className="text-xs text-zinc-400">
              Live UI preview mockups across the Street Map, WallRanks Top 5, and Home Feed (plus tracked view/click ROI reporting).
            </p>
          </div>
          <span className="font-street text-[11px] font-bold uppercase text-[#00E5FF]">
            Tracked Impressions &amp; Store Clicks
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Mockup 1: Street Map Pin */}
          <div className="neon-card print-card space-y-3 rounded-2xl p-4">
            <p className="font-street text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">
              1. Dark Street Map Store Pin
            </p>
            <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-[#2B2B38] bg-[#0A0B14] p-3">
              <img
                src="/brand/cities/hamilton-james.webp"
                alt="Hamilton Street Map Preview"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full border-2 border-[#FFE600] bg-[#14141E]/95 px-3 py-1 text-xs font-extrabold text-[#FFE600] shadow-lg">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#FFE600] text-[10px] font-black text-[#0D0D10]">
                  S
                </span>
                Your Storefront Pin
              </div>
              <span className="absolute bottom-2 right-2 z-10 rounded bg-[#00E5FF] px-2 py-0.5 text-[9px] font-extrabold text-[#0D0D10]">
                Directions →
              </span>
            </div>
            <p className="text-[11px] text-zinc-300">
              Gold storefront marker pinned right beside local Hamilton murals with popup offer and one-tap directions.
            </p>
          </div>

          {/* Mockup 2: WallRanks Prize Slot */}
          <div className="neon-card print-card space-y-3 rounded-2xl p-4">
            <p className="font-street text-[10px] font-bold uppercase tracking-wider text-[#FFE600]">
              2. Top 5 WallRanks Prize Slot
            </p>
            <div className="relative flex h-28 flex-col justify-between overflow-hidden rounded-xl border border-[#2B2B38] bg-[#101017] p-3">
              <img
                src="/brand/banners/wallrank-hero-banner.webp"
                alt="WallRanks Prize Slot Preview"
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div className="relative z-10 flex items-center justify-between text-[11px] font-bold text-white">
                <span>#1 - #10 Leaderboard Leaders</span>
                <span className="text-[#00E5FF]">4.9★</span>
              </div>
              <div className="relative z-10 flex items-center justify-between rounded-lg border border-[#FFE600]/45 bg-[#12121B]/90 px-2.5 py-2 text-[11px]">
                <span className="font-bold text-[#FFE600]">Prize Slot: $100 Store Pack</span>
                <span className="font-bold text-white">Claim →</span>
              </div>
            </div>
            <p className="text-[11px] text-zinc-300">
              Attached directly inside Homepage Top 5 boards and the full Weekly/Monthly/Yearly WallRanks page.
            </p>
          </div>

          {/* Mockup 3: Home Feed & Release Night */}
          <div className="neon-card print-card space-y-3 rounded-2xl p-4">
            <p className="font-street text-[10px] font-bold uppercase tracking-wider text-[#FF6BB5]">
              3. Release Night &amp; Feed Card
            </p>
            <div className="relative flex h-28 flex-col justify-between overflow-hidden rounded-xl border border-[#FF008C]/45 bg-[#151220] p-3">
              <img
                src="/brand/banners/release-night-crew.webp"
                alt="Release Night Showcase Preview"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <span className="relative z-10 font-street text-[10px] font-bold uppercase text-[#FF6BB5]">
                Sponsored Release Night Host
              </span>
              <p className="relative z-10 text-xs font-extrabold text-white">
                Top 3 Monthly Artists Live Paint at Your Wall + Door-Prize Raffle
              </p>
              <span className="relative z-10 text-[10px] font-semibold text-[#FFE600]">
                Tracked Click Link &amp; Photo Recap Included
              </span>
            </div>
            <p className="text-[11px] text-zinc-300">
              Drives real foot traffic to your shop or venue with photographer recap coverage and social sharing.
            </p>
          </div>
        </div>
      </section>

      {/* Founding Partner Option & Brand Safety */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="pulse-card-gold print-card flex items-start gap-4 rounded-2xl p-5">
          <img
            src="/brand/ui/founding-hamilton-partner.webp"
            alt="Founding Hamilton Partner Seal"
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div>
            <div className="flex items-center gap-2 text-[#FFE600]">
              <Gift className="h-5 w-5" />
              <h2 className="font-graffiti text-base">FOUNDING 3 LAUNCH SPECIAL ($1,000 / 4 MONTHS)</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-200">
              Strictly the <strong>first 3 businesses</strong> lock in <strong>4 full months of Tier 3 (Wall Champion) for $1,000 CAD</strong>{" "}
              (regular $2,796 value), plus a <strong>special front-page feature writeup</strong> and{" "}
              <strong>full-size front-page header advertisement</strong>. Also available: <strong>50% off 3-month packages</strong>{" "}
              on Tier 3 ($1,048.50), Tier 4 ($1,498.50), or custom Tier 5 multi-city plans, plus{" "}
              <strong>100-piece limited collab merch drops</strong> (50 online pre-sales promoted on the front page + 50 live drop-only). Always open to negotiate.
            </p>
          </div>
        </div>

        <div className="pulse-card-cyan print-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-[#4DF0FF]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-graffiti text-base">BRAND SAFETY &amp; RANK INTEGRITY</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-200">
            Street Pulse prohibits vandalism promotion, strips EXIF/GPS metadata on upload, maintains
            clear Legal/Commissioned/Sponsor wall classifications, and separates paid sponsorships
            from organic WallRanks competition scores. Full policies live at{" "}
            <Link href="/community-guidelines" className="font-bold text-[#FFE600] underline">
              /community-guidelines
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="font-bold text-[#FFE600] underline">
              /terms
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Direct Booking Footer */}
      <section className="neon-card print-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-graffiti text-base text-white">BOOK A FOUNDING SPONSOR SLOT</p>
          <p className="text-xs text-zinc-300">
            Contact Branded Creations directly to claim a Hamilton, Toronto, or Niagara Falls slot,
            co-host a Release Night, or donate Top 10 prizes.
          </p>
          <p className="text-[11px] text-zinc-400">
            Live Platform: https://streetpulse-sooty.vercel.app
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <a
            href="mailto:troublegolden905@gmail.com?subject=Street%20Pulse%20Media%20Kit%20Partnership%20Inquiry"
            className="inline-flex items-center gap-2 rounded-xl border border-[#FF008C]/50 bg-[#101018] px-4 py-2 text-xs font-bold text-white"
          >
            <Mail className="h-4 w-4 text-[#FF008C]" />
            troublegolden905@gmail.com
          </a>
          <div className="flex flex-wrap gap-2">
            <a
              href="tel:3653246266"
              className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#101018] px-4 py-2 text-xs font-bold text-[#4DF0FF]"
            >
              <Phone className="h-4 w-4" />
              365-324-6266
            </a>
            <Link
              href="/sponsors"
              className="print-hide pulse-btn-pink inline-flex items-center rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
            >
              Apply Online →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
