import { getLeaderboard } from "@/lib/leaderboard";
import { prisma } from "@/lib/prisma";

export const BADGE_CATALOG: Record<string, { label: string; tone: "gold" | "pink" | "cyan" | "purple" }> = {
  FIRST_DROP: { label: "First Drop", tone: "pink" },
  WALL_HUNTER: { label: "Wall Hunter", tone: "cyan" },
  SHARP_EYE: { label: "Sharp Eye", tone: "purple" },
  CULTURE_VOICE: { label: "Culture Voice", tone: "purple" },
  STREET_LENS: { label: "Street Lens", tone: "cyan" },
  WALL_KING: { label: "Wall King", tone: "gold" },
  TOP_10_CREW: { label: "Top 10 Crew", tone: "gold" },
  RELEASE_NIGHT: { label: "Release Night", tone: "pink" },
};

export async function createNotification(input: {
  userId: string;
  type: "RATING" | "REVIEW_LIKE" | "ARTIST_CREDIT" | "COMMENT" | "BADGE" | "BATTLE_VOTE";
  title: string;
  body: string;
  href?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        href: input.href || "/",
      },
    });
  } catch (err) {
    console.error("createNotification failed:", err);
  }
}

export async function syncUserBadges(userId: string) {
  try {
    const [
      user,
      spotsCount,
      helpfulLikesAgg,
      artistBoard,
      photoBoard,
      reviewerBoard,
      existingBadges,
    ] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          handle: true,
          _count: {
            select: {
              posts: true,
              reviews: true,
              releaseNightSpots: true,
            },
          },
        },
      }),
      prisma.spot.count({ where: { createdById: userId } }),
      prisma.review.aggregate({
        where: { reviewerId: userId },
        _sum: { likeCount: true },
      }),
      getLeaderboard({ category: "ARTIST", period: "MONTHLY", citySlug: "all" }),
      getLeaderboard({ category: "PHOTOGRAPHER", period: "MONTHLY", citySlug: "all" }),
      getLeaderboard({ category: "REVIEWER", period: "MONTHLY", citySlug: "all" }),
      prisma.userBadge.findMany({
        where: { userId },
        select: { badgeKey: true },
      }),
    ]);

    if (!user) return [];

    const earnedKeys = new Set<string>();
    if (user._count.posts >= 1) earnedKeys.add("FIRST_DROP");
    if (spotsCount >= 1) earnedKeys.add("WALL_HUNTER");
    if (user._count.reviews >= 3) earnedKeys.add("SHARP_EYE");
    if ((helpfulLikesAgg._sum.likeCount ?? 0) >= 2) earnedKeys.add("CULTURE_VOICE");
    if (user._count.releaseNightSpots >= 1) earnedKeys.add("RELEASE_NIGHT");

    const artistRank = artistBoard.entries.find((e) => e.userId === userId)?.rank;
    const photoRank = photoBoard.entries.find((e) => e.userId === userId)?.rank;
    const reviewerRank = reviewerBoard.entries.find((e) => e.userId === userId)?.rank;

    if (artistRank === 1) earnedKeys.add("WALL_KING");
    if (photoRank === 1) earnedKeys.add("STREET_LENS");
    if (
      (artistRank && artistRank <= 10) ||
      (photoRank && photoRank <= 10) ||
      (reviewerRank && reviewerRank <= 10)
    ) {
      earnedKeys.add("TOP_10_CREW");
    }

    const existingSet = new Set(existingBadges.map((b) => b.badgeKey));
    const missingKeys = Array.from(earnedKeys).filter((key) => !existingSet.has(key) && BADGE_CATALOG[key]);

    for (const key of missingKeys) {
      const def = BADGE_CATALOG[key];
      await prisma.userBadge
        .create({
          data: {
            userId,
            badgeKey: key,
            label: def.label,
            tone: def.tone,
          },
        })
        .catch(() => undefined);

      await createNotification({
        userId,
        type: "BADGE",
        title: `Badge Unlocked: ${def.label}`,
        body: `You earned the ${def.label} achievement badge on Street Pulse.`,
        href: `/u/${user.handle}`,
      });
    }

    return prisma.userBadge.findMany({
      where: { userId },
      orderBy: { awardedAt: "desc" },
    });
  } catch (err) {
    console.error("syncUserBadges failed:", err);
    return [];
  }
}
