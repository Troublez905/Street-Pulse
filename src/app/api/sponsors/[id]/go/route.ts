import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function safeExternalUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const fallback = new URL("/sponsors", req.url);

  try {
    const sponsor = await prisma.sponsor.findUnique({
      where: { id },
      select: { id: true, websiteUrl: true },
    });

    if (!sponsor) {
      return NextResponse.redirect(fallback, 302);
    }

    await prisma.sponsor.update({
      where: { id: sponsor.id },
      data: { clickCount: { increment: 1 } },
    });

    const target = safeExternalUrl(sponsor.websiteUrl);
    return NextResponse.redirect(target ?? fallback, 302);
  } catch (err) {
    console.error("GET /api/sponsors/[id]/go error:", err);
    return NextResponse.redirect(fallback, 302);
  }
}
