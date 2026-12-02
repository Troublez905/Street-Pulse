import { Camera, Flame, MessageSquare, PlusCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { POST_TYPE_META } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CapturesGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; type?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const citySlug = params.city || "all";
  const postType = params.type || "ALL";
  const sort = params.sort || "recent";

  const orderBy =
    sort === "top"
      ? [{ avgRating: "desc" as const }, { ratingCount: "desc" as const }]
      : sort === "discussed"
      ? [{ commentCount: "desc" as const }, { createdAt: "desc" as const }]
      : [{ createdAt: "desc" as const }];

  const [cities, posts] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.post.findMany({
      where: {
        ...(citySlug !== "all" ? { city: { slug: citySlug } } : {}),
        ...(postType !== "ALL" ? { postType } : {}),
      },
      include: {
        author: {
          select: { handle: true, displayName: true, avatarUrl: true, role: true },
        },
        creditedArtist: {
          select: { handle: true, displayName: true },
        },
        city: { select: { slug: true, name: true } },
        spot: {
          select: { id: true, title: true, neighborhood: true, wallType: true },
        },
      },
      orderBy,
      take: 60,
    }),
  ]);

  function buildUrl(next: { city?: string; type?: string; sort?: string }) {
    const p = new URLSearchParams();
    const c = next.city ?? citySlug;
    const t = next.type ?? postType;
    const s = next.sort ?? sort;
    if (c && c !== "all") p.set("city", c);
    if (t && t !== "ALL") p.set("type", t);
    if (s && s !== "recent") p.set("sort", s);
    const qs = p.toString();
    return qs ? `/captures?${qs}` : "/captures";
  }

  return (
    <div className="space-y-6">
      {/* Shared Hero Banner */}
      <section className="relative h-44 overflow-hidden rounded-2xl border border-[#2B2B38] bg-[#14141A] sm:h-52">
        <img
          src="/brand/ui/card-trending-wall.webp"
          alt="Community Captures"
          className="absolute inset-0 h-full w-full scale-[1.03] object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/95 via-[#0D0D10]/80 to-transparent" />
        <div className="relative flex h-full flex-col justify-center p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/50 bg-[#00E5FF]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#4DF0FF]">
              <Camera className="h-3.5 w-3.5" />
              Capture the Culture.
            </span>
            <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
              COMMUNITY CAPTURES
            </h1>
            <p className="mt-1 max-w-xl text-xs text-zinc-300 sm:text-sm">
              Wall pieces, street photography, and digital graphics uploaded across Hamilton,
              Toronto, and Niagara Falls. Rate 1–5 stars and drop critiques.
            </p>
          </div>

          <Link
            href="/submit"
            className="pulse-btn-pink mt-3 inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase sm:mt-0"
          >
            <PlusCircle className="h-4 w-4" />
            Upload Capture
          </Link>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#2B2B38] bg-[#14141A] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildUrl({ city: "all" })}
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              citySlug === "all"
                ? "bg-[#FFE600] text-[#0D0D10]"
                : "bg-[#0D0D10] text-zinc-300 hover:text-white"
            }`}
          >
            All Cities
          </Link>
          {cities.map((c) => (
            <Link
              key={c.id}
              href={buildUrl({ city: c.slug })}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                citySlug === c.slug
                  ? "bg-[#FFE600] text-[#0D0D10]"
                  : "bg-[#0D0D10] text-zinc-300 hover:text-white"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: "All Media" },
            { key: "PHOTOGRAPH", label: POST_TYPE_META.PHOTOGRAPH.label },
            { key: "ARTIST_PIECE", label: POST_TYPE_META.ARTIST_PIECE.label },
            { key: "ARTIST_GRAPHIC", label: POST_TYPE_META.ARTIST_GRAPHIC.label },
          ].map((tab) => (
            <Link
              key={tab.key}
              href={buildUrl({ type: tab.key })}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                postType === tab.key
                  ? "bg-[#FF008C] text-white"
                  : "border border-[#2B2B38] bg-[#0D0D10] text-zinc-300 hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}

          {[
            { key: "recent", label: "Latest", icon: Sparkles },
            { key: "top", label: "Top Rated", icon: Flame },
            { key: "discussed", label: "Most Discussed", icon: MessageSquare },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.key}
                href={buildUrl({ sort: s.key })}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                  sort === s.key
                    ? "bg-[#00E5FF]/20 text-[#4DF0FF]"
                    : "bg-[#0D0D10] text-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {s.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3-Column Captures Grid */}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-[#2B2B38] bg-[#14141A] p-12 text-center">
          <p className="text-base font-bold text-white">No captures match this filter yet.</p>
          <Link
            href="/submit"
            className="pulse-btn-pink mt-3 inline-block rounded-xl px-5 py-2 text-xs font-bold uppercase"
          >
            Drop a Capture
          </Link>
        </div>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </section>
      )}
    </div>
  );
}
