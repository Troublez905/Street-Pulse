import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getAuthSession();
    const viewerId = session?.user?.id ?? null;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            handle: true,
            displayName: true,
            avatarUrl: true,
            role: true,
            bio: true,
            crewName: true,
            cameraGear: true,
            isVerified: true,
          },
        },
        creditedArtist: {
          select: {
            id: true,
            handle: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        city: true,
        spot: {
          include: {
            sponsor: {
              select: { id: true, name: true, slug: true },
            },
            posts: {
              where: { id: { not: id } },
              take: 6,
              orderBy: { createdAt: "desc" },
              select: {
                id: true,
                title: true,
                imageUrl: true,
                avgRating: true,
                author: { select: { handle: true, displayName: true } },
              },
            },
          },
        },
        reviews: {
          orderBy: [{ likeCount: "desc" }, { createdAt: "desc" }],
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
            likes: viewerId
              ? {
                  where: { userId: viewerId },
                  select: { id: true },
                }
              : false,
          },
        },
        comments: {
          where: { parentId: null },
          orderBy: { createdAt: "asc" },
          include: {
            author: {
              select: {
                id: true,
                handle: true,
                displayName: true,
                avatarUrl: true,
                role: true,
              },
            },
            replies: {
              orderBy: { createdAt: "asc" },
              include: {
                author: {
                  select: {
                    id: true,
                    handle: true,
                    displayName: true,
                    avatarUrl: true,
                    role: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const formattedReviews = post.reviews.map((r) => ({
      id: r.id,
      postId: r.postId,
      stars: r.stars,
      body: r.body,
      likeCount: r.likeCount,
      createdAt: r.createdAt,
      reviewer: r.reviewer,
      likedByMe: Array.isArray(r.likes) ? r.likes.length > 0 : false,
    }));

    return NextResponse.json({
      post: {
        ...post,
        reviews: formattedReviews,
      },
    });
  } catch (err) {
    console.error("GET /api/posts/[id] error:", err);
    return NextResponse.json({ error: "Failed to load post" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.authorId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/posts/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
