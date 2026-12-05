"use client";

import { Flame, PlusCircle, Swords, Trophy } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StreetAvatar } from "@/components/StreetAvatar";

interface BattleEntryUI {
  id: string;
  voteCount: number;
  votedByMe: boolean;
  city: { id: string; slug: string; name: string };
  user: { id: string; handle: string; displayName: string; avatarUrl: string; role: string };
  post: {
    id: string;
    title: string;
    imageUrl: string;
    avgRating: number;
    ratingCount: number;
    postType: string;
  };
}

interface CityStandingUI {
  cityId: string;
  slug: string;
  name: string;
  totalVotes: number;
  entryCount: number;
}

export function BattleArenaClient({
  battleId,
  initialStandings,
  initialEntries,
  eligiblePosts,
}: {
  battleId: string;
  initialStandings: CityStandingUI[];
  initialEntries: BattleEntryUI[];
  eligiblePosts: Array<{ id: string; title: string }>;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [cityFilter, setCityFilter] = useState("all");
  const [entries, setEntries] = useState<BattleEntryUI[]>(initialEntries);
  const [selectedPostId, setSelectedPostId] = useState(eligiblePosts[0]?.id ?? "");
  const [entering, setEntering] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const visibleEntries =
    cityFilter === "all"
      ? entries
      : entries.filter((e) => e.city.slug === cityFilter);

  const maxCityVotes = Math.max(...initialStandings.map((c) => c.totalVotes), 1);

  async function handleVote(entryId: string) {
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    setMsg(null);
    const res = await fetch("/api/battles/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not record vote.");
      return;
    }
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? { ...e, voteCount: data.voteCount, votedByMe: data.voted }
          : e
      )
    );
    router.refresh();
  }

  async function handleEnterBattle(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPostId) return;
    setEntering(true);
    setMsg(null);
    try {
      const res = await fetch("/api/battles/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ battleId, postId: selectedPostId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Failed to enter battle.");
      } else {
        setMsg("Piece entered into the City Clash!");
        router.refresh();
      }
    } finally {
      setEntering(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* City Clash Scoreboard */}
      <section className="pulse-card-gold rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2B38] pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#FFE600]" />
            <h2 className="font-graffiti text-base text-white">
              CITY CLASH STANDINGS
            </h2>
          </div>
          <span className="font-street text-xs font-bold uppercase tracking-wider text-[#FFE600]">
            Hamilton vs. Toronto vs. Niagara Falls
          </span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {initialStandings.map((c, idx) => {
            const pct = Math.max(10, Math.round((c.totalVotes / maxCityVotes) * 100));
            return (
              <div
                key={c.cityId}
                className="rounded-xl border border-[#2B2B38] bg-[#101018] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-street text-xs font-extrabold uppercase text-[#FFE600]">
                    #{idx + 1} {c.name}
                  </span>
                  <span className="text-xs font-bold text-[#00E5FF]">
                    {c.totalVotes} votes
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#1C1C28]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF008C] via-[#FFE600] to-[#00E5FF]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-zinc-400">
                  {c.entryCount} competing drop{c.entryCount === 1 ? "" : "s"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Enter Your Piece Bar */}
      <section className="neon-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 font-graffiti text-sm text-[#FF6BB5]">
            <Swords className="h-4 w-4" />
            ENTER YOUR PIECE IN THIS CLASH
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Select one of your uploaded pieces or photos to compete for your home city.
          </p>
        </div>

        {session?.user ? (
          eligiblePosts.length > 0 ? (
            <form onSubmit={handleEnterBattle} className="flex flex-wrap items-center gap-2">
              <select
                value={selectedPostId}
                onChange={(e) => setSelectedPostId(e.target.value)}
                className="max-w-xs rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-xs font-semibold text-white outline-none"
              >
                {eligiblePosts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={entering}
                className="pulse-btn-pink rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
              >
                {entering ? "Entering..." : "Submit Entry"}
              </button>
            </form>
          ) : (
            <Link
              href="/submit"
              className="pulse-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
            >
              <PlusCircle className="h-4 w-4" />
              Drop a Piece First
            </Link>
          )
        ) : (
          <Link
            href="/auth/signin"
            className="pulse-btn-pink inline-flex items-center rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
          >
            Sign In to Compete →
          </Link>
        )}
      </section>

      {msg && (
        <p className="rounded-xl border border-[#00E5FF]/45 bg-[#00E5FF]/10 px-4 py-2.5 text-xs font-semibold text-[#4DF0FF]">
          {msg}
        </p>
      )}

      {/* City Filter + Entries Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-graffiti text-base text-white">
            BATTLE ENTRIES ({visibleEntries.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCityFilter("all")}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                cityFilter === "all"
                  ? "bg-[#FFE600] text-[#0D0D10]"
                  : "bg-[#1A1A26] text-zinc-300"
              }`}
            >
              All Cities
            </button>
            {initialStandings.map((c) => (
              <button
                key={c.cityId}
                type="button"
                onClick={() => setCityFilter(c.slug)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  cityFilter === c.slug
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : "bg-[#1A1A26] text-zinc-300"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEntries.map((entry, idx) => {
            const isOwn = session?.user?.id === entry.user.id;
            return (
              <article
                key={entry.id}
                className="neon-card flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div>
                  <Link href={`/post/${entry.post.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#0D0D14]">
                    <img
                      src={entry.post.imageUrl}
                      alt={entry.post.title}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0D0D10]/90 px-2.5 py-0.5 font-street text-[10px] font-extrabold uppercase text-[#FFE600]">
                      #{idx + 1} • {entry.city.name}
                    </span>
                  </Link>
                  <div className="p-4">
                    <Link
                      href={`/post/${entry.post.id}`}
                      className="line-clamp-1 text-base font-extrabold text-white hover:text-[#FFE600]"
                    >
                      {entry.post.title}
                    </Link>
                    <Link
                      href={`/u/${entry.user.handle}`}
                      className="mt-2 flex items-center gap-2 text-xs text-zinc-400 hover:text-white"
                    >
                      <StreetAvatar
                        src={entry.user.avatarUrl}
                        alt={entry.user.displayName}
                        role={entry.user.role}
                        size="xs"
                      />
                      <span className="font-semibold text-zinc-200">{entry.user.displayName}</span>
                      <span>@{entry.user.handle}</span>
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#252534] bg-[#101018] px-4 py-3">
                  <span className="font-street text-xs font-extrabold text-[#00E5FF]">
                    {entry.voteCount} Battle Vote{entry.voteCount === 1 ? "" : "s"}
                  </span>
                  <button
                    type="button"
                    disabled={isOwn}
                    onClick={() => handleVote(entry.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold uppercase transition ${
                      entry.votedByMe
                        ? "bg-[#FFE600] text-[#0D0D10]"
                        : "bg-[#FF008C] text-white hover:bg-[#ff2aa0]"
                    } disabled:opacity-45`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    {isOwn ? "Your Entry" : entry.votedByMe ? "Voted" : "Vote City"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
