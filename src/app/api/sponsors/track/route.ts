import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const trackSchema = z.object({
  sponsorId: z.string().min(1),
  event: z.enum(["VIEW", "CLICK"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tracking payload" }, { status: 400 });
    }

    const { sponsorId, event } = parsed.data;
    await prisma.sponsor.updateMany({
      where: { id: sponsorId, status: "ACTIVE" },
      data: event === "CLICK" ? { clickCount: { increment: 1 } } : { viewCount: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/sponsors/track error:", err);
    return NextResponse.json({ error: "Tracking update failed" }, { status: 500 });
  }
}
