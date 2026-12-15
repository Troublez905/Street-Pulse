import { PrismaClient } from "@prisma/client";
import {
  SEED_EVENT_BANNERS,
  SEED_POST_IMAGES,
  SEED_USER_MEDIA,
} from "../src/lib/seedMediaMap";

const prisma = new PrismaClient();

const OLD_DEFAULT_BANNERS = new Set([
  "/brand/banner-nights.png",
  "/brand/hero-neon-alley.png",
  "/brand/hero-urban-vibes.png",
]);

async function main() {
  let upgradedUsers = 0;
  let upgradedPosts = 0;
  let upgradedEvents = 0;

  for (const [handle, media] of Object.entries(SEED_USER_MEDIA)) {
    const user = await prisma.user.findUnique({
      where: { handle },
      select: { id: true, email: true, avatarUrl: true, bannerUrl: true },
    });
    if (!user) continue;

    const updates: { avatarUrl?: string; bannerUrl?: string } = {};

    if (!user.avatarUrl || user.avatarUrl.startsWith("/seed/")) {
      updates.avatarUrl = media.avatarUrl;
    }

    if (
      user.email.endsWith("@streetpulse.local") &&
      (!user.bannerUrl || OLD_DEFAULT_BANNERS.has(user.bannerUrl))
    ) {
      updates.bannerUrl = media.bannerUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: updates,
      });
      upgradedUsers += 1;
    }
  }

  for (const [postId, imageUrl] of Object.entries(SEED_POST_IMAGES)) {
    const result = await prisma.post.updateMany({
      where: {
        id: postId,
        OR: [
          { imageUrl: { startsWith: "/seed/" } },
          { imageUrl: { startsWith: "/brand/" } },
        ],
      },
      data: { imageUrl },
    });
    upgradedPosts += result.count;
  }

  for (const [slug, bannerUrl] of Object.entries(SEED_EVENT_BANNERS)) {
    const result = await prisma.releaseNightEvent.updateMany({
      where: {
        slug,
        bannerUrl: { in: Array.from(OLD_DEFAULT_BANNERS) },
      },
      data: { bannerUrl },
    });
    upgradedEvents += result.count;
  }

  console.log(
    `Seed media upgrade complete: ${upgradedUsers} users, ${upgradedPosts} posts, ${upgradedEvents} events updated.`
  );
}

main()
  .catch((err) => {
    console.error("Seed media upgrade error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
