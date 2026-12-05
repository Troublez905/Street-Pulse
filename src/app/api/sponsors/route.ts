import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SPONSOR_CATEGORIES, SPONSOR_TIERS } from "@/lib/constants";
import { notifyNewSponsorInquiry } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const citySlug = searchParams.get("city");
    const category = searchParams.get("category");

    const sponsors = await prisma.sponsor.findMany({
      where: {
        status: "ACTIVE",
        ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
        ...(category && category !== "ALL" ? { category } : {}),
      },
      include: {
        city: { select: { id: true, slug: true, name: true } },
        contestRewards: {
          where: { isActive: true },
          include: { city: { select: { name: true, slug: true } } },
        },
        _count: {
          select: { spots: true, releaseEvents: true },
        },
      },
      orderBy: [{ tier: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ sponsors });
  } catch (err) {
    console.error("GET /api/sponsors error:", err);
    return NextResponse.json({ error: "Failed to load sponsors" }, { status: 500 });
  }
}

const sponsorApplicationSchema = z.object({
  name: z.string().trim().min(2, "Business name is required").max(100),
  category: z.enum(SPONSOR_CATEGORIES),
  cityId: z.string().min(1),
  address: z.string().trim().max(160).default(""),
  websiteUrl: z.string().trim().max(200).default(""),
  description: z.string().trim().min(10, "Tell the community what you offer").max(800),
  tier: z.enum(SPONSOR_TIERS).default("COMMUNITY"),
  contactEmail: z.string().trim().email("Valid contact email required"),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = sponsorApplicationSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid sponsor submission" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.name) || "sponsor";
    let slug = baseSlug;
    let count = 1;
    while (await prisma.sponsor.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${count}`;
      count += 1;
    }

    const sponsor = await prisma.sponsor.create({
      data: {
        name: parsed.data.name,
        slug,
        category: parsed.data.category,
        cityId: parsed.data.cityId,
        address: parsed.data.address,
        websiteUrl: parsed.data.websiteUrl,
        description: parsed.data.description,
        tier: parsed.data.tier,
        contactEmail: parsed.data.contactEmail,
        status: "PENDING",
      },
      include: { city: true },
    });

    const notify = await notifyNewSponsorInquiry(sponsor);

    return NextResponse.json({ sponsor, emailNotified: notify.sent }, { status: 201 });
  } catch (err) {
    console.error("POST /api/sponsors error:", err);
    return NextResponse.json({ error: "Failed to submit sponsor request" }, { status: 500 });
  }
}
