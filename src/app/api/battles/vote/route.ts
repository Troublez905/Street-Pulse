import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { createNotification } from "@/lib/badges";
import { prisma } from "@/lib/prisma";

const voteSchema = z.object({
  entryId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to vote." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = voteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid entry vote" }, { status: 400 });
    }

    const entry = await prisma.wallBattleEntry.findUnique({
      where: { id: parsed.data.entryId },
      include: { post: { select: { title: true } } },
    });
    if (!entry) {
      return NextResponse.json({ error: "Battle entry not found" }, { status: 404 });
    }
    if (entry.userId === session.user.id) {
      return NextResponse.json({ error: "You cannot vote for your own entry." }, { status: 403 });
    }

    const existing = await prisma.wallBattleVote.findUnique({
      where: {
        entryId_userId: {
          entryId: entry.id,
          userId: session.user.id,
        },
      },
    });

    let voted = false;
    let voteCount = entry.voteCount;

    if (existing) {
      await prisma.wallBattleVote.delete({ where: { id: existing.id } });
      voteCount = Math.max(0, entry.voteCount - 1);
      await prisma.wallBattleEntry.update({
        where: { id: entry.id },
        data: { voteCount },
      });
      voted = false;
    } else {
      await prisma.wallBattleVote.create({
        data: { entryId: entry.id, userId: session.user.id },
      });
      voteCount = entry.voteCount + 1;
      await prisma.wallBattleEntry.update({
        where: { id: entry.id },
        data: { voteCount },
      });
      voted = true;

      await createNotification({
        userId: entry.userId,
        type: "BATTLE_VOTE",
        title: `City Clash Vote on "${entry.post.title}"`,
        body: `@${session.user.handle || "A voter"} backed your entry in Wall Battles!`,
        href: "/battles",
      });
    }

    return NextResponse.json({ voted, voteCount });
  } catch (err) {
    console.error("POST /api/battles/vote error:", err);
    return NextResponse.json({ error: "Failed to toggle battle vote" }, { status: 500 });
  }
}
