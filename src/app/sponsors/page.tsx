import { ExternalLink, Gift, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { PageHeroBanner, SectionBanner } from "@/components/SectionHeader";
import { SponsorApplyForm } from "@/components/SponsorApplyForm";
import { SponsorViewTracker } from "@/components/SponsorViewTracker";
import { SPONSOR_CATEGORY_LABELS, type SponsorCategory } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SponsorsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";

  const [cities, sponsors, rewards] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.sponsor.findMany({
      where: {
        status: "ACTIVE",
        ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      },
      include: {
        city: true,
        contestRewards: { where: { isActive: true } },
      },
      orderBy: [{ tier: "desc" }, { name: "asc" }],
    }),
    prisma.contestReward.findMany({
      where: {
        isActive: true,
        ...(citySlug !== "all" ? { OR: [{ city: { slug: citySlug } }, { cityId: null }] } : {}),
      },
      include: { sponsor: true, city: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <SponsorViewTracker sponsorIds={sponsors.map((s) => s.id)} />
      <PageHeroBanner
        kicker="Support the Art. Fuel the Culture."
        title="SPONSORS & TOP 10 REWARDS"
        description="Local art supply stores, streetwear shops, and venues fuel Street Pulse by sponsoring spray paint packs, apparel drops, and door prizes for Weekly, Monthly, and Yearly WallRanks Top 10 winners."
        imageSrc="/brand/ui/cta-spray-rep.webp"
        imageAlt="Street Pulse Sponsors"
        tone="gold"
        imageClassName="object-cover object-right opacity-35"
        rightSlot={
          <div className="flex flex-col gap-2 text-xs">
            <a
              href="mailto:troublegolden905@gmail.com"
              className="inline-flex items-center gap-2 rounded-xl border border-[#FF008C]/50 bg-[#0D0D10]/90 px-3.5 py-2 font-bold text-white"
            >
              <Mail className="h-3.5 w-3.5 text-[#FF008C]" />
              troublegolden905@gmail.com
            </a>
            <a
              href="tel:3653246266"
              className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#0D0D10]/90 px-3.5 py-2 font-bold text-[#4DF0FF]"
            >
              <Phone className="h-3.5 w-3.5" />
              365-324-6266
            </a>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/about#invest"
                className="font-street rounded-xl bg-[#FFE600] px-3.5 py-2 text-center font-extrabold uppercase text-[#0D0D10]"
              >
                4 Packages →
              </Link>
              <Link
                href="/media-kit"
                className="font-street rounded-xl border border-[#FF008C]/60 bg-[#FF008C]/15 px-3.5 py-2 text-center font-extrabold uppercase text-white hover:bg-[#FF008C]/25"
              >
                Media Kit →
              </Link>
            </div>
          </div>
        }
      />

      {/* Founding Hamilton Partner Launch Discount */}
      <section className="pulse-card-gold flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src="/brand/ui/founding-hamilton-partner.webp"
            alt="Founding Hamilton Partner Seal"
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 font-graffiti text-sm text-[#FFE600]">
              <Gift className="h-4 w-4" />
              FOUNDING 3 LAUNCH SPECIAL ($1,000 FOR 4 MONTHS)
            </p>
            <p className="text-xs leading-relaxed text-zinc-200">
              Strictly the <strong>first 3 businesses</strong> get <strong>4 full months of Tier 3 (Wall Champion) for $1,000 CAD</strong>{" "}
              plus a <strong>special front-page feature writeup</strong> and <strong>full-size front-page header ad</strong>.
              Also available: <strong>50% off 3-month packages</strong> on Tier 3, Tier 4, or custom Tier 5 multi-city plans. Open to negotiating a partnership that involves your shop directly.
            </p>
          </div>
        </div>
        <Link
          href="/media-kit"
          className="font-street shrink-0 rounded-xl bg-[#FFE600] px-4 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-[#0D0D10] hover:bg-[#fff04d]"
        >
          View Media Kit →
        </Link>
      </section>

      {/* Active Top 10 Contest Rewards */}
      <section className="space-y-4">
        <SectionBanner
          title="ACTIVE LEADERBOARD PRIZES"
          tone="pink"
          actionHref="/about#invest"
          actionLabel="Compare Packages →"
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => (
            <div key={reward.id} className="neon-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase">
                <span className="rounded-full bg-[#FF1E8E]/20 px-2.5 py-0.5 text-[#FF6BB5]">
                  {reward.period} • {reward.category}
                </span>
                <span className="text-[#FFD400]">{reward.rankRange}</span>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-white">{reward.title}</h3>
              <p className="mt-1 text-xs text-zinc-300">{reward.description}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-[#26263A] pt-3 text-xs text-zinc-400">
                <img
                  src={reward.sponsor.logoUrl}
                  alt={reward.sponsor.name}
                  className="h-6 w-6 rounded"
                />
                <span>Sponsored by {reward.sponsor.name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Active Sponsor Stores */}
      <section className="space-y-4">
        <SectionBanner
          title={`SUPPORTING SHOPS & PARTNERS (${sponsors.length})`}
          tone="gold"
        />
        <div className="grid gap-4 md:grid-cols-2">
          {sponsors.map((sponsor) => (
            <div key={sponsor.id} className="neon-card flex gap-4 rounded-2xl p-5">
              <img
                src={sponsor.logoUrl}
                alt={sponsor.name}
                className="h-16 w-16 shrink-0 rounded-xl border border-[#2A2A3F] object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-[#FFD400]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFD400]">
                    Sponsored • {sponsor.tier}
                  </span>
                  <span className="text-xs text-zinc-400">{sponsor.city.name}</span>
                </div>
                <h3 className="mt-1 text-base font-extrabold text-white">{sponsor.name}</h3>
                <p className="text-xs font-semibold text-[#00E5FF]">
                  {SPONSOR_CATEGORY_LABELS[sponsor.category as SponsorCategory] ??
                    sponsor.category}
                </p>
                <p className="mt-1.5 text-xs text-zinc-300">{sponsor.description}</p>
                {sponsor.address && (
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-[#FFD400]" />
                    {sponsor.address}
                  </p>
                )}
                {sponsor.websiteUrl && (
                  <div className="mt-2.5">
                    <a
                      href={`/api/sponsors/${sponsor.id}/go`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-2.5 py-1 text-[11px] font-bold text-[#4DF0FF] hover:bg-[#00E5FF]/20"
                    >
                      Visit Store Website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sponsor Application Form */}
      <SponsorApplyForm cities={cities} />
    </div>
  );
}
