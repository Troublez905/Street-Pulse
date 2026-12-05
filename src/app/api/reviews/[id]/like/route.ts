import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { createNotification, syncUserBadges } from "@/lib/badges";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: reviewId } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to like reviews." }, { status: 401 });
    }

    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    if (review.reviewerId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot like your own review." },
        { status: 403 }
      );
    }

    const existing = await prisma.reviewLike.findUnique({
      where: {
        reviewId_userId: {
          reviewId,
          userId: session.user.id,
        },
      },
    });

    const result = await prisma.$transaction(async (tx) => {
      let liked = false;
      if (existing) {
        await tx.reviewLike.delete({ where: { id: existing.id } });
        liked = false;
      } else {
        await tx.reviewLike.create({
          data: {
            reviewId,
            userId: session.user.id,
          },
        });
        liked = true;
      }

      const likeCount = await tx.reviewLike.count({ where: { reviewId } });
      await tx.review.update({
        where: { id: reviewId },
        data: { likeCount },
      });

      return { liked, likeCount };
    });

    if (result.liked) {
      await Promise.all([
        createNotification({
          userId: review.reviewerId,
          type: "REVIEW_LIKE",
          title: "Helpful review liked (+4 pts!)",
          body: `@${session.user.handle || "A member"} liked your critique on Street Pulse.`,
          href: `/post/${review.postId}`,
        }),
        syncUserBadges(review.reviewerId),
      ]);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/reviews/[id]/like error:", err);
    return NextResponse.json({ error: "Failed to toggle review like" }, { status: 500 });
  }
}
