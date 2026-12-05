import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { createNotification, syncUserBadges } from "@/lib/badges";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  stars: z.number().int().min(1).max(5),
  body: z.string().trim().max(1000).default(""),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to rate and review." }, { status: 401 });
    }

    const json = await req.json();
    const parsed = reviewSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid rating payload" },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.authorId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot rate or review your own post." },
        { status: 403 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.upsert({
        where: {
          postId_reviewerId: {
            postId,
            reviewerId: session.user.id,
          },
        },
        update: {
          stars: parsed.data.stars,
          body: parsed.data.body,
        },
        create: {
          postId,
          reviewerId: session.user.id,
          stars: parsed.data.stars,
          body: parsed.data.body,
        },
        include: {
          reviewer: {
            select: {
              id: true,
              handle: true,
              displayName: true,
              avatarUrl: true,
              role: true,
              isVerified: true,
            },
          },
        },
      });

      const agg = await tx.review.aggregate({
        where: { postId },
        _avg: { stars: true },
        _count: { id: true },
      });

      const updatedPost = await tx.post.update({
        where: { id: postId },
        data: {
          avgRating: Math.round((agg._avg.stars ?? 0) * 100) / 100,
          ratingCount: agg._count.id,
        },
      });

      return { review, updatedPost };
    });

    await Promise.all([
      createNotification({
        userId: post.authorId,
        type: "RATING",
        title: `New ${parsed.data.stars}★ rating on "${post.title}"`,
        body: parsed.data.body
          ? parsed.data.body.slice(0, 120)
          : `@${session.user.handle || "A reviewer"} rated your piece.`,
        href: `/post/${postId}`,
      }),
      syncUserBadges(session.user.id),
      syncUserBadges(post.authorId),
    ]);

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts/[id]/reviews error:", err);
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}
