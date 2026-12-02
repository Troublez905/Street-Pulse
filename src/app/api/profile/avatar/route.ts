import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { processAndSaveAvatar } from "@/lib/upload";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to upload an avatar." }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("avatar");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please choose an image file." }, { status: 400 });
    }

    const savedUrl = await processAndSaveAvatar(file);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatarUrl: savedUrl },
    });

    const publicUrl = savedUrl.startsWith("data:")
      ? `/api/avatar/${session.user.id}?v=${Date.now()}`
      : savedUrl;

    return NextResponse.json({ avatarUrl: publicUrl }, { status: 201 });
  } catch (err) {
    console.error("POST /api/profile/avatar error:", err);
    const message = err instanceof Error ? err.message : "Failed to upload avatar";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
