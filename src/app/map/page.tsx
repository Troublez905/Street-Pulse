import { MapExplorer } from "@/components/MapExplorer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; spot?: string }>;
}) {
  const params = await searchParams;
  const [cities, spots, sponsors] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.spot.findMany({
      include: {
        city: { select: { slug: true, name: true } },
        posts: {
          orderBy: [{ avgRating: "desc" }, { createdAt: "desc" }],
          select: { id: true, title: true, imageUrl: true, avgRating: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sponsor.findMany({
      where: { status: "ACTIVE", lat: { not: null }, lng: { not: null } },
      include: { city: { select: { slug: true, name: true } } },
    }),
  ]);

  return (
    <MapExplorer
      cities={cities}
      spots={spots}
      sponsors={sponsors}
      initialCitySlug={params.city || "all"}
      initialSpotId={params.spot || null}
    />
  );
}
