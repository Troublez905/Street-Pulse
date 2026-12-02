import { Camera, Crown, MapPin, Search, Star, Users } from "lucide-react";
import Link from "next/link";
import { RolePill } from "@/components/SiteHeader";
import { parseJsonArray } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ArtistsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; city?: string; q?: string }>;
}) {
  const params = await searchParams;
  const roleFilter = (params.role || "ALL").toUpperCase();
  const citySlug = params.city || "all";
  const query = (params.q || "").trim();

  const [cities, users] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.user.findMany({
      where: {
        role:
          roleFilter === "ARTIST" ||
          roleFilter === "PHOTOGRAPHER" ||
          roleFilter === "REVIEWER"
            ? roleFilter
            : { in: ["ARTIST", "PHOTOGRAPHER", "REVIEWER"] },
        ...(citySlug !== "all" ? { homeCity: { slug: citySlug } } : {}),
        ...(query
          ? {
              OR: [
                { displayName: { contains: query, mode: "insensitive" } },
                { handle: { contains: query, mode: "insensitive" } },
                { crewName: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        homeCity: { select: { name: true, slug: true } },
        posts: {
          select: { avgRating: true, ratingCount: true },
        },
        _count: {
          select: { posts: true, followers: true, reviews: true },
        },
      },
      orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  function buildUrl(next: { role?: string; city?: string; q?: string }) {
    const p = new URLSearchParams();
    const r = next.role ?? roleFilter;
    const c = next.city ?? citySlug;
    const qVal = next.q ?? query;
    if (r && r !== "ALL") p.set("role", r);
    if (c && c !== "all") p.set("city", c);
    if (qVal) p.set("q", qVal);
    const qs = p.toString();
    return qs ? `/artists?${qs}` : "/artists";
  }

  return (
    <div className="space-y-6">
      {/* Shared Hero Banner */}
      <section className="relative h-44 overflow-hidden rounded-2xl border border-[#2B2B38] bg-[#14141A] sm:h-52">
        <img
          src="/brand/ui/card-mural-queen.webp"
          alt="Street Pulse Creators"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/95 via-[#0D0D10]/80 to-transparent" />
        <div className="relative flex h-full flex-col justify-center p-6 sm:p-8">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FF008C]/50 bg-[#FF008C]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FF6BB5]">
            <Users className="h-3.5 w-3.5" />
            Creator Directory
          </span>
          <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">
            ARTIST &amp; CREATOR PROFILES
          </h1>
          <p className="mt-1 max-w-xl text-xs text-zinc-300 sm:text-sm">
            Browse graffiti artists, street photographers, and top reviewers across Hamilton,
            Toronto, and Niagara Falls.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#2B2B38] bg-[#14141A] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: "All Profiles", activeCls: "bg-[#FFE600] text-[#0D0D10]" },
            { key: "ARTIST", label: "Graffiti Artists", activeCls: "bg-[#FF008C] text-white" },
            {
              key: "PHOTOGRAPHER",
              label: "Photographers",
              activeCls: "bg-[#00E5FF] text-[#0D0D10]",
            },
            { key: "REVIEWER", label: "Reviewers", activeCls: "bg-[#942BFF] text-white" },
          ].map((tab) => (
            <Link
              key={tab.key}
              href={buildUrl({ role: tab.key })}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide transition ${
                roleFilter === tab.key
                  ? tab.activeCls
                  : "border border-[#2B2B38] bg-[#0D0D10] text-zinc-300 hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Link
              href={buildUrl({ city: "all" })}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                citySlug === "all"
                  ? "bg-[#FFE600] text-[#0D0D10]"
                  : "bg-[#0D0D10] text-zinc-300"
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
                    : "bg-[#0D0D10] text-zinc-300"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>

          <form action="/artists" method="GET" className="flex items-center gap-1.5">
            {roleFilter !== "ALL" && <input type="hidden" name="role" value={roleFilter} />}
            {citySlug !== "all" && <input type="hidden" name="city" value={citySlug} />}
            <div className="flex items-center gap-1.5 rounded-xl border border-[#2B2B38] bg-[#0D0D10] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="Search @handle or crew..."
                className="w-36 bg-transparent text-xs text-white placeholder-zinc-500 outline-none sm:w-44"
              />
            </div>
          </form>
        </div>
      </section>

      {/* Profiles Grid */}
      {users.length === 0 ? (
        <div className="rounded-2xl border border-[#2B2B38] bg-[#14141A] p-10 text-center text-sm text-zinc-400">
          No profiles matched your filter. Try clearing the search or switching cities.
        </div>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((u) => {
            const totalVotes = u.posts.reduce((acc, p) => acc + p.ratingCount, 0);
            const avgStar =
              totalVotes > 0
                ? u.posts.reduce((acc, p) => acc + p.avgRating * p.ratingCount, 0) / totalVotes
                : 0;
            const styles = parseJsonArray(u.styleTagsJson).slice(0, 3);
            const accentTop =
              u.role === "ARTIST"
                ? "border-t-[#FF008C]"
                : u.role === "PHOTOGRAPHER"
                ? "border-t-[#00E5FF]"
                : "border-t-[#942BFF]";

            return (
              <article
                key={u.id}
                className={`flex flex-col justify-between rounded-2xl border border-[#2B2B38] border-t-2 bg-[#14141A] p-5 transition hover:-translate-y-0.5 hover:border-zinc-500 ${accentTop}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/u/${u.handle}`} className="flex items-center gap-3">
                      <img
                        src={u.avatarUrl}
                        alt={u.displayName}
                        className="h-14 w-14 rounded-full border-2 border-[#2B2B38] object-cover"
                      />
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-extrabold text-white hover:text-[#FFE600]">
                          {u.displayName}
                        </h2>
                        <p className="text-xs text-zinc-400">@{u.handle}</p>
                        <div className="mt-1">
                          <RolePill role={u.role} />
                        </div>
                      </div>
                    </Link>

                    {u.homeCity && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0D0D10] px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
                        <MapPin className="h-3 w-3 text-[#FFE600]" />
                        {u.homeCity.name}
                      </span>
                    )}
                  </div>

                  {u.crewName && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6BB5]">
                      <Crown className="h-3.5 w-3.5" />
                      Crew: {u.crewName}
                    </p>
                  )}
                  {u.cameraGear && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4DF0FF]">
                      <Camera className="h-3.5 w-3.5" />
                      {u.cameraGear}
                    </p>
                  )}

                  {u.bio && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                      {u.bio}
                    </p>
                  )}

                  {styles.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {styles.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-[#0D0D10] px-2 py-0.5 text-[11px] text-zinc-300"
                        >
                          #{s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#262634] pt-3 text-xs">
                  <div className="flex items-center gap-3 text-zinc-300">
                    <span>
                      <strong className="text-white">{u._count.posts}</strong> posts
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#FFE600]">
                      <Star className="h-3.5 w-3.5 fill-[#FFE600]" />
                      {avgStar > 0 ? avgStar.toFixed(1) : "—"}
                    </span>
                    <span>
                      <strong className="text-white">{u._count.followers}</strong> followers
                    </span>
                  </div>

                  <Link
                    href={`/u/${u.handle}`}
                    className="font-bold text-[#00E5FF] hover:underline"
                  >
                    Profile →
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
