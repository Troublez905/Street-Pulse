import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const enterSchema = z.object({
  battleId: z.string().min(1),
  postId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to enter a battle." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = enterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid battle entry" }, { status: 400 });
    }

    const [battle, post] = await Promise.all([
      prisma.wallBattle.findUnique({ where: { id: parsed.data.battleId } }),
      prisma.post.findUnique({ where: { id: parsed.data.postId } }),
    ]);

    if (!battle || battle.status !== "ACTIVE") {
      return NextResponse.json({ error: "Active battle not found." }, { status: 404 });
    }
    if (!post || post.authorId !== session.user.id) {
      return NextResponse.json({ error: "You can only enter your own uploaded piece." }, { status: 403 });
    }

    const entry = await prisma.wallBattleEntry.upsert({
      where: {
        battleId_postId: {
          battleId: battle.id,
          postId: post.id,
        },
      },
      update: {},
      create: {
        battleId: battle.id,
        postId: post.id,
        userId: session.user.id,
        cityId: post.cityId,
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/battles/enter error:", err);
    return NextResponse.json({ error: "Failed to enter battle" }, { status: 500 });
  }
}
