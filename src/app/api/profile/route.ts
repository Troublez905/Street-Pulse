import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { ONBOARDING_ROLES, serializeJsonArray } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { homeCity: true },
    });
    const safeUser =
      user && user.avatarUrl.startsWith("data:")
        ? { ...user, avatarUrl: `/api/avatar/${user.id}` }
        : user;
    return NextResponse.json({ user: safeUser });
  } catch (err) {
    console.error("GET /api/profile error:", err);
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

const profilePatchSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Handle must be at least 3 characters")
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/, "Handle can only contain letters, numbers, and underscores")
    .optional(),
  displayName: z.string().trim().min(2).max(60).optional(),
  role: z.enum(ONBOARDING_ROLES).optional(),
  bio: z.string().trim().max(500).optional(),
  crewName: z.string().trim().max(60).optional().nullable(),
  cameraGear: z.string().trim().max(80).optional().nullable(),
  instagramUrl: z.string().trim().max(150).optional().nullable(),
  homeCityId: z.string().optional().nullable(),
  avatarUrl: z.string().trim().max(500).optional(),
  styleTags: z.array(z.string()).max(8).optional(),
  onboarded: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const parsed = profilePatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.handle) {
      const normalized = data.handle.toLowerCase();
      const conflict = await prisma.user.findFirst({
        where: {
          handle: normalized,
          id: { not: session.user.id },
        },
      });
      if (conflict) {
        return NextResponse.json({ error: "That handle is already taken." }, { status: 409 });
      }
      data.handle = normalized;
    }

    const current = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!current) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent non-admins from elevating to ADMIN (schema already restricts to ONBOARDING_ROLES)
    const nextRole = current.role === "ADMIN" ? "ADMIN" : data.role ?? current.role;

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(data.handle ? { handle: data.handle } : {}),
        ...(data.displayName ? { displayName: data.displayName } : {}),
        role: nextRole,
        ...(data.bio !== undefined ? { bio: data.bio } : {}),
        ...(data.crewName !== undefined ? { crewName: data.crewName } : {}),
        ...(data.cameraGear !== undefined ? { cameraGear: data.cameraGear } : {}),
        ...(data.instagramUrl !== undefined ? { instagramUrl: data.instagramUrl } : {}),
        ...(data.homeCityId !== undefined ? { homeCityId: data.homeCityId } : {}),
        ...(data.avatarUrl && !data.avatarUrl.startsWith("/api/avatar/")
          ? { avatarUrl: data.avatarUrl }
          : {}),
        ...(data.styleTags ? { styleTagsJson: serializeJsonArray(data.styleTags) } : {}),
        ...(data.onboarded !== undefined ? { onboarded: data.onboarded } : {}),
      },
      include: { homeCity: true },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/profile error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
