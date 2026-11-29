import { NextResponse } from "next/server";
import { isDemoAuthEnabled, isGoogleAuthConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    const artists = await prisma.user.findMany({
      where: { role: "ARTIST" },
      select: { id: true, handle: true, displayName: true },
      orderBy: { displayName: "asc" },
    });

    const demoUsers = isDemoAuthEnabled
      ? await prisma.user.findMany({
          select: {
            id: true,
            email: true,
            handle: true,
            displayName: true,
            role: true,
            avatarUrl: true,
            homeCity: { select: { name: true } },
          },
          orderBy: [{ role: "asc" }, { displayName: "asc" }],
        })
      : [];

    return NextResponse.json({
      cities,
      artists,
      demoUsers,
      googleEnabled: isGoogleAuthConfigured,
      demoEnabled: isDemoAuthEnabled,
    });
  } catch (err) {
    console.error("GET /api/cities error:", err);
    return NextResponse.json({ error: "Failed to load metadata" }, { status: 500 });
  }
}
