import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const citySlug = searchParams.get("city");
    const wallType = searchParams.get("wallType");

    const spots = await prisma.spot.findMany({
      where: {
        ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
        ...(wallType && wallType !== "ALL" ? { wallType } : {}),
      },
      include: {
        city: {
          select: { id: true, slug: true, name: true, centerLat: true, centerLng: true },
        },
        sponsor: {
          select: { id: true, name: true, slug: true, category: true },
        },
        posts: {
          orderBy: [{ avgRating: "desc" }, { createdAt: "desc" }],
          include: {
            author: {
              select: {
                id: true,
                handle: true,
                displayName: true,
                avatarUrl: true,
                role: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const sponsors = await prisma.sponsor.findMany({
      where: {
        status: "ACTIVE",
        lat: { not: null },
        lng: { not: null },
        ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      },
      include: {
        city: { select: { id: true, slug: true, name: true } },
      },
    });

    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ spots, sponsors, cities });
  } catch (err) {
    console.error("GET /api/spots error:", err);
    return NextResponse.json({ error: "Failed to load spots" }, { status: 500 });
  }
}
