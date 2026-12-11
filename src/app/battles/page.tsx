import { Gift } from "lucide-react";
import Link from "next/link";
import { BattleArenaClient } from "@/components/BattleArenaClient";
import { PageHeroBanner } from "@/components/SectionHeader";
import { getAuthSession } from "@/lib/auth";
import { getBattleArenaData } from "@/lib/battles";

export const dynamic = "force-dynamic";

export default async function WallBattlesPage() {
  const session = await getAuthSession();
  const data = await getBattleArenaData(session?.user?.id);

  return (
    <div className="space-y-8">
      <PageHeroBanner
        kicker={`Monthly City Clash • ${data.battle.theme}`}
        title={data.battle.title.toUpperCase()}
        description={data.battle.description}
        imageSrc="/brand/banners/city-clash-battle.webp"
        imageAlt="Street Pulse Wall Battles"
        tone="pink"
        imageClassName="object-cover object-center opacity-50"
        rightSlot={
          <div className="rounded-xl border border-[#FFE600]/45 bg-[#0D0D10]/90 p-3.5 text-xs">
            <p className="flex items-center gap-1.5 font-street font-extrabold uppercase text-[#FFE600]">
              <Gift className="h-4 w-4" />
              Sponsor Prize Pool
            </p>
            <p className="mt-1 font-bold text-white">{data.battle.prizePool}</p>
            <Link
              href="/about#invest"
              className="mt-2 inline-block font-bold text-[#00E5FF] hover:underline"
            >
              Sponsor Next Battle →
            </Link>
          </div>
        }
      />

      <BattleArenaClient
        battleId={data.battle.id}
        initialStandings={data.cityStandings}
        initialEntries={data.entries}
        eligiblePosts={data.eligiblePosts}
      />
    </div>
  );
}
