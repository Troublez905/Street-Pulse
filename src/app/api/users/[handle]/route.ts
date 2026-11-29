import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    const { handle } = await context.params;
    const session = await getAuthSession();

    const user = await prisma.user.findUnique({
      where: { handle: handle.toLowerCase() },
      include: {
        homeCity: true,
        posts: {
          orderBy: { createdAt: "desc" },
          include: {
            city: true,
            spot: true,
            creditedArtist: {
              select: { id: true, handle: true, displayName: true },
            },
          },
        },
        creditedPosts: {
          orderBy: { createdAt: "desc" },
          include: {
            city: true,
            spot: true,
            author: {
              select: { id: true, handle: true, displayName: true, role: true },
            },
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            post: {
              select: {
                id: true,
                title: true,
                imageUrl: true,
                city: { select: { name: true, slug: true } },
                author: { select: { handle: true, displayName: true } },
              },
            },
          },
        },
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const isFollowing = session?.user?.id
      ? Boolean(
          await prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: session.user.id,
                followingId: user.id,
              },
            },
          })
        )
      : false;

    const totalLikesReceived = user.reviews.reduce((sum, r) => sum + r.likeCount, 0);
    const totalRatingsOnPosts = user.posts.reduce((sum, p) => sum + p.ratingCount, 0);
    const avgStarAcrossPosts =
      totalRatingsOnPosts > 0
        ? Math.round(
            (user.posts.reduce((sum, p) => sum + p.avgRating * p.ratingCount, 0) /
              totalRatingsOnPosts) *
              100
          ) / 100
        : 0;

    return NextResponse.json({
      user,
      isFollowing,
      stats: {
        totalLikesReceived,
        totalRatingsOnPosts,
        avgStarAcrossPosts,
      },
    });
  } catch (err) {
    console.error("GET /api/users/[handle] error:", err);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}
