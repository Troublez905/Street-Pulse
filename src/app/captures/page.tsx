import { Flame, MessageSquare, PlusCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { PageHeroBanner } from "@/components/SectionHeader";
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
      <PageHeroBanner
        kicker="Capture the Culture."
        title="COMMUNITY CAPTURES"
        description="Wall pieces, street photography, and digital graphics uploaded across Hamilton, Toronto, and Niagara Falls. Rate 1–5 stars and drop critiques."
        imageSrc="/brand/banners/hero-captures-alley.webp"
        imageAlt="Community Captures"
        tone="cyan"
        imageClassName="object-cover object-right opacity-55"
        rightSlot={
          <Link
            href="/submit"
            className="pulse-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase"
          >
            <PlusCircle className="h-4 w-4" />
            Upload Capture
          </Link>
        }
      />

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
