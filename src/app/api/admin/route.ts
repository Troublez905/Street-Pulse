import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getAuthSession();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [sponsors, reports, cities, invoiceRequests] = await Promise.all([
    prisma.sponsor.findMany({
      include: { city: true },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.report.findMany({
      include: { reporter: { select: { handle: true, displayName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.city.findMany({ orderBy: { name: "asc" } }),
    prisma.invoiceRequest.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  return NextResponse.json({ sponsors, reports, cities, invoiceRequests });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("UPDATE_SPONSOR"),
    sponsorId: z.string().min(1),
    status: z.enum(["PENDING", "ACTIVE", "PAUSED"]),
  }),
  z.object({
    action: z.literal("RESOLVE_REPORT"),
    reportId: z.string().min(1),
    status: z.enum(["OPEN", "RESOLVED", "DISMISSED"]),
  }),
  z.object({
    action: z.literal("UPDATE_INVOICE"),
    invoiceId: z.string().min(1),
    status: z.enum(["PENDING", "INVOICED", "PAID"]),
  }),
  z.object({
    action: z.literal("ADD_CITY"),
    name: z.string().trim().min(2).max(60),
    slug: z.string().trim().min(2).max(40).regex(/^[a-z0-9-]+$/),
    region: z.string().trim().min(2).max(60),
    country: z.string().trim().min(2).max(60).default("Canada"),
    centerLat: z.number().min(-90).max(90),
    centerLng: z.number().min(-180).max(180),
  }),
]);

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const json = await req.json();
    const parsed = adminActionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid admin payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.action === "UPDATE_SPONSOR") {
      const sponsor = await prisma.sponsor.update({
        where: { id: data.sponsorId },
        data: { status: data.status },
      });
      return NextResponse.json({ sponsor });
    }

    if (data.action === "RESOLVE_REPORT") {
      const report = await prisma.report.update({
        where: { id: data.reportId },
        data: { status: data.status },
      });
      return NextResponse.json({ report });
    }

    if (data.action === "UPDATE_INVOICE") {
      const invoice = await prisma.invoiceRequest.update({
        where: { id: data.invoiceId },
        data: { status: data.status },
      });
      return NextResponse.json({ invoice });
    }

    const city = await prisma.city.create({
      data: {
        name: data.name,
        slug: data.slug,
        region: data.region,
        country: data.country,
        centerLat: data.centerLat,
        centerLng: data.centerLng,
      },
    });
    return NextResponse.json({ city }, { status: 201 });
  } catch (err) {
    console.error("PATCH /api/admin error:", err);
    return NextResponse.json({ error: "Admin update failed" }, { status: 500 });
  }
}
