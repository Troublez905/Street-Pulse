import { SubmitPostForm } from "@/components/SubmitPostForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ spotId?: string; cityId?: string }>;
}) {
  const params = await searchParams;
  const [cities, spots, artists] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.spot.findMany({
      include: {
        city: { select: { slug: true, name: true } },
        posts: { select: { id: true, title: true, imageUrl: true, avgRating: true } },
      },
      orderBy: { title: "asc" },
    }),
    prisma.user.findMany({
      where: { role: "ARTIST" },
      select: { id: true, handle: true, displayName: true },
      orderBy: { displayName: "asc" },
    }),
  ]);

  return (
    <SubmitPostForm
      cities={cities}
      spots={spots}
      artists={artists}
      initialSpotId={params.spotId}
      initialCityId={params.cityId}
    />
  );
}
