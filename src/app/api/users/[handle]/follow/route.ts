import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    const { handle } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to follow." }, { status: 401 });
    }

    const target = await prisma.user.findUnique({
      where: { handle: handle.toLowerCase() },
      select: { id: true },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (target.id === session.user.id) {
      return NextResponse.json({ error: "You cannot follow yourself." }, { status: 400 });
    }

    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: target.id,
        },
      },
    });

    let following = false;
    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      following = false;
    } else {
      await prisma.follow.create({
        data: {
          followerId: session.user.id,
          followingId: target.id,
        },
      });
      following = true;
    }

    const followerCount = await prisma.follow.count({ where: { followingId: target.id } });
    return NextResponse.json({ following, followerCount });
  } catch (err) {
    console.error("POST /api/users/[handle]/follow error:", err);
    return NextResponse.json({ error: "Failed to toggle follow" }, { status: 500 });
  }
}
