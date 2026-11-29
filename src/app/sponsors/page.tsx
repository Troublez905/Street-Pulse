import { Gift, MapPin, Store } from "lucide-react";
import { SponsorApplyForm } from "@/components/SponsorApplyForm";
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
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400]/50 bg-[#FFD400]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFD400]">
          <Store className="h-3.5 w-3.5" />
          Local Art Supplies, Streetwear &amp; Venues
        </span>
        <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
          Sponsors &amp; Top 10 Contest Rewards
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Supporting local stores fuel Street Pulse by sponsoring spray paint packs, apparel drops,
          and door prizes for Weekly, Monthly, and Yearly Wall Rank Top 10 winners.
        </p>
      </div>

      {/* Active Top 10 Contest Rewards */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
          <Gift className="h-5 w-5 text-[#FF1E8E]" />
          Active Leaderboard Prizes
        </h2>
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
        <h2 className="text-lg font-extrabold text-white">
          Supporting Shops &amp; Partners ({sponsors.length})
        </h2>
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
