import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const spot = await prisma.spot.findUnique({
      where: { id },
      include: {
        city: true,
        sponsor: { select: { id: true, name: true, slug: true, logoUrl: true } },
        posts: {
          orderBy: { createdAt: "desc" },
          include: {
            author: { select: { id: true, handle: true, displayName: true, avatarUrl: true, role: true } },
            creditedArtist: { select: { handle: true, displayName: true } },
          },
        },
      },
    });

    if (!spot) {
      return NextResponse.json({ error: "Spot not found" }, { status: 404 });
    }

    return NextResponse.json({ spot });
  } catch (err) {
    console.error("GET /api/spots/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch spot" }, { status: 500 });
  }
}

const spotStatusSchema = z.object({
  status: z.enum(["ACTIVE", "BUFFED", "ARCHIVED"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Curator admin required" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = spotStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid spot status" }, { status: 400 });
    }

    const spot = await prisma.spot.update({
      where: { id },
      data: { status: parsed.data.status },
      select: { id: true, status: true },
    });

    return NextResponse.json({ spot });
  } catch (err) {
    console.error("PATCH /api/spots/[id] error:", err);
    return NextResponse.json({ error: "Failed to update wall status" }, { status: 500 });
  }
}
