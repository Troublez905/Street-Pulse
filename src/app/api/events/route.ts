import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const citySlug = searchParams.get("city");
    const session = await getAuthSession();

    const events = await prisma.releaseNightEvent.findMany({
      where: {
        ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      },
      include: {
        city: true,
        sponsor: true,
        spot: true,
        artists: {
          orderBy: { rank: "asc" },
          include: {
            user: {
              select: {
                id: true,
                handle: true,
                displayName: true,
                avatarUrl: true,
                crewName: true,
              },
            },
          },
        },
        _count: { select: { rsvps: true } },
        rsvps: session?.user?.id
          ? {
              where: { userId: session.user.id },
              select: { ticketCode: true },
            }
          : false,
      },
      orderBy: { eventDate: "asc" },
    });

    return NextResponse.json({ events });
  } catch (err) {
    console.error("GET /api/events error:", err);
    return NextResponse.json({ error: "Failed to load events" }, { status: 500 });
  }
}
