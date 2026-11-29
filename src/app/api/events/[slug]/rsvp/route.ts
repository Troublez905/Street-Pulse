import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to RSVP." }, { status: 401 });
    }

    const event = await prisma.releaseNightEvent.findUnique({
      where: { slug },
      include: { city: true },
    });
    if (!event) {
      return NextResponse.json({ error: "Release Night event not found" }, { status: 404 });
    }

    const existing = await prisma.eventRsvp.findUnique({
      where: {
        eventId_userId: {
          eventId: event.id,
          userId: session.user.id,
        },
      },
    });

    if (existing) {
      await prisma.eventRsvp.delete({ where: { id: existing.id } });
      const count = await prisma.eventRsvp.count({ where: { eventId: event.id } });
      return NextResponse.json({ rsvped: false, ticketCode: null, rsvpCount: count });
    }

    const cityCode = event.city.slug.slice(0, 3).toUpperCase();
    const randomCode = crypto.randomInt(1000, 9999);
    const ticketCode = `SP-${cityCode}-${randomCode}`;

    const rsvp = await prisma.eventRsvp.create({
      data: {
        eventId: event.id,
        userId: session.user.id,
        ticketCode,
      },
    });
    const count = await prisma.eventRsvp.count({ where: { eventId: event.id } });

    return NextResponse.json(
      { rsvped: true, ticketCode: rsvp.ticketCode, rsvpCount: count },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/events/[slug]/rsvp error:", err);
    return NextResponse.json({ error: "Failed to toggle RSVP" }, { status: 500 });
  }
}
