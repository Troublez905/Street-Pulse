import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await context.params;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (!user?.avatarUrl) {
      return NextResponse.redirect(new URL("/brand/avatars/avatar-01.webp", req.url));
    }

    if (user.avatarUrl.startsWith("data:image/")) {
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(user.avatarUrl);
      if (match) {
        const mimeType = match[1];
        const buffer = Buffer.from(match[2], "base64");
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Cache-Control": "public, max-age=3600, must-revalidate",
          },
        });
      }
    }

    const target = user.avatarUrl.startsWith("http")
      ? user.avatarUrl
      : new URL(user.avatarUrl, req.url);
    return NextResponse.redirect(target);
  } catch (err) {
    console.error("GET /api/avatar/[userId] error:", err);
    return NextResponse.redirect(new URL("/brand/avatars/avatar-01.webp", req.url));
  }
}
