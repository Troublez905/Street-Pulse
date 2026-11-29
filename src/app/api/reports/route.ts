import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reportSchema = z.object({
  targetType: z.enum(["POST", "REVIEW", "COMMENT", "SPOT", "USER"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(5, "Please describe the issue").max(500),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to report." }, { status: 401 });
    }

    const json = await req.json();
    const parsed = reportSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid report" },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        reporterId: session.user.id,
        targetType: parsed.data.targetType,
        targetId: parsed.data.targetId,
        reason: parsed.data.reason,
      },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports error:", err);
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
