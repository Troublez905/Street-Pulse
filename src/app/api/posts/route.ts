import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthSession } from "@/lib/auth";
import { createNotification, syncUserBadges } from "@/lib/badges";
import {
  LOCATION_PRECISIONS,
  POST_TYPES,
  WALL_TYPES,
  serializeJsonArray,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { processAndSaveImage } from "@/lib/upload";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const citySlug = searchParams.get("city");
    const postType = searchParams.get("postType");
    const style = searchParams.get("style");
    const authorHandle = searchParams.get("author");
    const spotId = searchParams.get("spotId");
    const sort = searchParams.get("sort") || "recent";
    const limitParam = Number(searchParams.get("limit") || "40");
    const take = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 40;

    const orderBy =
      sort === "top"
        ? [{ avgRating: "desc" as const }, { ratingCount: "desc" as const }]
        : sort === "discussed"
        ? [{ commentCount: "desc" as const }, { createdAt: "desc" as const }]
        : [{ createdAt: "desc" as const }];

    const posts = await prisma.post.findMany({
      where: {
        ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
        ...(postType && postType !== "ALL" ? { postType } : {}),
        ...(authorHandle ? { author: { handle: authorHandle } } : {}),
        ...(spotId ? { spotId } : {}),
        ...(style && style !== "all" ? { styleTagsJson: { contains: style } } : {}),
      },
      include: {
        author: {
          select: {
            id: true,
            handle: true,
            displayName: true,
            avatarUrl: true,
            role: true,
            isVerified: true,
          },
        },
        creditedArtist: {
          select: {
            id: true,
            handle: true,
            displayName: true,
          },
        },
        city: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
        spot: {
          select: {
            id: true,
            title: true,
            neighborhood: true,
            addressHint: true,
            lat: true,
            lng: true,
            wallType: true,
            locationPrecision: true,
          },
        },
      },
      orderBy,
      take,
    });

    return NextResponse.json({ posts });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json({ error: "Failed to load posts" }, { status: 500 });
  }
}

const createPostSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().max(1500).default(""),
  postType: z.enum(POST_TYPES),
  cityId: z.string().min(1),
  styleTags: z.array(z.string()).max(6).default([]),
  creditedArtistId: z.string().optional().nullable(),
  creditedArtistName: z.string().trim().max(80).optional().nullable(),
  spotId: z.string().optional().nullable(),
  newSpot: z
    .object({
      title: z.string().trim().min(3).max(120),
      neighborhood: z.string().trim().min(2).max(80),
      addressHint: z.string().trim().max(140).default(""),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      wallType: z.enum(WALL_TYPES).default("STREET_SIGHTING"),
      locationPrecision: z.enum(LOCATION_PRECISIONS).default("EXACT"),
    })
    .optional()
    .nullable(),
  imageUrl: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to post." }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";
    let payloadRaw: Record<string, unknown>;
    let uploadedImageUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("image");
      if (file instanceof File && file.size > 0) {
        uploadedImageUrl = await processAndSaveImage(file);
      }

      const newSpotRaw = form.get("newSpot");
      const styleTagsRaw = form.get("styleTags");
      payloadRaw = {
        title: form.get("title"),
        description: form.get("description") || "",
        postType: form.get("postType"),
        cityId: form.get("cityId"),
        styleTags:
          typeof styleTagsRaw === "string" && styleTagsRaw.trim()
            ? JSON.parse(styleTagsRaw)
            : [],
        creditedArtistId: form.get("creditedArtistId") || null,
        creditedArtistName: form.get("creditedArtistName") || null,
        spotId: form.get("spotId") || null,
        newSpot:
          typeof newSpotRaw === "string" && newSpotRaw.trim()
            ? JSON.parse(newSpotRaw)
            : null,
        imageUrl: form.get("imageUrl") || undefined,
      };
    } else {
      payloadRaw = (await req.json()) as Record<string, unknown>;
    }

    const parsed = createPostSchema.safeParse(payloadRaw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const finalImageUrl = uploadedImageUrl || data.imageUrl;
    if (!finalImageUrl) {
      return NextResponse.json(
        { error: "Please upload an artwork or street photo." },
        { status: 400 }
      );
    }

    if (data.postType !== "ARTIST_GRAPHIC" && !data.spotId && !data.newSpot) {
      return NextResponse.json(
        { error: "Street pieces and photos require a mapped wall location." },
        { status: 400 }
      );
    }

    let resolvedSpotId = data.spotId || null;
    if (!resolvedSpotId && data.newSpot) {
      const createdSpot = await prisma.spot.create({
        data: {
          cityId: data.cityId,
          title: data.newSpot.title,
          neighborhood: data.newSpot.neighborhood,
          addressHint: data.newSpot.addressHint,
          lat: data.newSpot.lat,
          lng: data.newSpot.lng,
          wallType: data.newSpot.wallType,
          locationPrecision: data.newSpot.locationPrecision,
          createdById: session.user.id,
        },
      });
      resolvedSpotId = createdSpot.id;
    }

    const post = await prisma.post.create({
      data: {
        authorId: session.user.id,
        postType: data.postType,
        spotId: resolvedSpotId,
        cityId: data.cityId,
        creditedArtistId: data.creditedArtistId || null,
        creditedArtistName: data.creditedArtistName || null,
        title: data.title,
        description: data.description,
        styleTagsJson: serializeJsonArray(data.styleTags),
        imageUrl: finalImageUrl,
      },
      include: {
        city: true,
        spot: true,
        author: {
          select: { id: true, handle: true, displayName: true, avatarUrl: true, role: true },
        },
      },
    });

    await syncUserBadges(session.user.id);
    if (data.creditedArtistId && data.creditedArtistId !== session.user.id) {
      await createNotification({
        userId: data.creditedArtistId,
        type: "ARTIST_CREDIT",
        title: "You were credited on a street drop!",
        body: `@${session.user.handle || "a creator"} credited you on "${post.title}".`,
        href: `/post/${post.id}`,
      });
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    const message = err instanceof Error ? err.message : "Failed to create post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
