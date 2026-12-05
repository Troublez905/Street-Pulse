import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { createNotification } from "@/lib/badges";
import { prisma } from "@/lib/prisma";

const commentSchema = z.object({
  body: z.string().trim().min(1, "Comment cannot be empty").max(800),
  parentId: z.string().optional().nullable(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await context.params;
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to comment." }, { status: 401 });
    }

    const json = await req.json();
    const parsed = commentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const comment = await prisma.$transaction(async (tx) => {
      const created = await tx.comment.create({
        data: {
          postId,
          authorId: session.user.id,
          parentId: parsed.data.parentId || null,
          body: parsed.data.body,
        },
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
      });

      const commentCount = await tx.comment.count({ where: { postId } });
      await tx.post.update({
        where: { id: postId },
        data: { commentCount },
      });

      return created;
    });

    if (post.authorId !== session.user.id) {
      await createNotification({
        userId: post.authorId,
        type: "COMMENT",
        title: `New comment on "${post.title}"`,
        body: `@${session.user.handle || "Someone"}: ${parsed.data.body.slice(0, 110)}`,
        href: `/post/${postId}`,
      });
    }

    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts/[id]/comments error:", err);
    return NextResponse.json({ error: "Failed to post comment" }, { status: 500 });
  }
}
