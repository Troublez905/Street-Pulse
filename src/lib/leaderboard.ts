import type { LeaderboardCategory, LeaderboardPeriod } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

const GLOBAL_MEAN_RATING = 3.5;
const BAYESIAN_MIN_WEIGHT = 5;

export function getPeriodStartDate(period: LeaderboardPeriod, now = new Date()): Date {
  const days = period === "WEEKLY" ? 7 : period === "MONTHLY" ? 30 : 365;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

/**
 * Bayesian weighted star average:
 * prevents a single 5-star rating from outranking 20x 4.8-star ratings.
 */
export function calculateBayesianScore(
  avgStars: number,
  ratingCount: number,
  globalMean = GLOBAL_MEAN_RATING,
  minWeight = BAYESIAN_MIN_WEIGHT
): number {
  if (ratingCount <= 0) return 0;
  return (ratingCount * avgStars + minWeight * globalMean) / (ratingCount + minWeight);
}

export function calculateArtistOrPhotographerScore(params: {
  avgStars: number;
  ratingCount: number;
  ratedPostsCount: number;
  uniqueReviewers: number;
}): { weightedAvg: number; totalScore: number } {
  const weightedAvg = calculateBayesianScore(params.avgStars, params.ratingCount);
  const postBonus = Math.min(params.ratedPostsCount, 10) * 2.5;
  const reviewerReachBonus = Math.min(params.uniqueReviewers, 25) * 0.8;
  const totalScore = Math.round((weightedAvg * 20 + postBonus + reviewerReachBonus) * 10) / 10;
  return {
    weightedAvg: Math.round(weightedAvg * 100) / 100,
    totalScore,
  };
}

/**
 * Reviewer scoring rewards consistent ratings + substantive critiques (25+ chars)
 * + bonus points whenever community members Like their reviews.
 */
export function calculateReviewerScore(params: {
  ratingsCount: number;
  detailedCritiquesCount: number;
  reviewLikesReceived: number;
}): {
  basePoints: number;
  critiquePoints: number;
  likeBonusPoints: number;
  totalScore: number;
} {
  const basePoints = params.ratingsCount * 2;
  const critiquePoints = params.detailedCritiquesCount * 5;
  const likeBonusPoints = params.reviewLikesReceived * 4;
  return {
    basePoints,
    critiquePoints,
    likeBonusPoints,
    totalScore: basePoints + critiquePoints + likeBonusPoints,
  };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  handle: string;
  displayName: string;
  avatarUrl: string;
  role: string;
  isVerified: boolean;
  cityName: string | null;
  citySlug: string | null;
  score: number;
  isReleaseNightQualifier: boolean;
  metrics: {
    avgStars?: number;
    weightedAvg?: number;
    ratingsReceived?: number;
    postsCount?: number;
    uniqueReviewers?: number;
    ratingsGiven?: number;
    detailedCritiques?: number;
    reviewLikesReceived?: number;
    likeBonusPoints?: number;
  };
}

export interface LeaderboardResult {
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  citySlug: string;
  entries: LeaderboardEntry[];
  rewards: Array<{
    id: string;
    title: string;
    description: string;
    rankRange: string;
    sponsorName: string;
    sponsorLogoUrl: string;
    sponsorCategory: string;
    cityName: string | null;
  }>;
}

export async function getLeaderboard(opts: {
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  citySlug?: string;
}): Promise<LeaderboardResult> {
  const category = opts.category;
  const period = opts.period;
  const citySlug = opts.citySlug && opts.citySlug !== "all" ? opts.citySlug : "all";
  const since = getPeriodStartDate(period);

  const cityFilter =
    citySlug !== "all"
      ? await prisma.city.findUnique({ where: { slug: citySlug } })
      : null;

  let entries: LeaderboardEntry[] = [];

  if (category === "ARTIST" || category === "PHOTOGRAPHER") {
    const users = await prisma.user.findMany({
      where: {
        role: category,
        ...(cityFilter ? { homeCityId: cityFilter.id } : {}),
      },
      include: {
        homeCity: true,
        posts: {
          where: {
            createdAt: { gte: since },
            ...(cityFilter ? { cityId: cityFilter.id } : {}),
          },
          include: {
            reviews: true,
          },
        },
      },
    });

    const scored = users
      .map((u) => {
        const allReviews = u.posts.flatMap((p) => p.reviews);
        const ratingCount = allReviews.length;
        const avgStars =
          ratingCount > 0
            ? allReviews.reduce((sum, r) => sum + r.stars, 0) / ratingCount
            : 0;
        const ratedPostsCount = u.posts.filter((p) => p.reviews.length > 0).length;
        const uniqueReviewers = new Set(allReviews.map((r) => r.reviewerId)).size;
        const { weightedAvg, totalScore } = calculateArtistOrPhotographerScore({
          avgStars,
          ratingCount,
          ratedPostsCount,
          uniqueReviewers,
        });

        return {
          userId: u.id,
          handle: u.handle,
          displayName: u.displayName,
          avatarUrl: u.avatarUrl,
          role: u.role,
          isVerified: u.isVerified,
          cityName: u.homeCity?.name ?? null,
          citySlug: u.homeCity?.slug ?? null,
          score: totalScore,
          postsTotal: u.posts.length,
          metrics: {
            avgStars: Math.round(avgStars * 100) / 100,
            weightedAvg,
            ratingsReceived: ratingCount,
            postsCount: u.posts.length,
            uniqueReviewers,
          },
        };
      })
      .filter((item) => item.postsTotal > 0 || item.metrics.ratingsReceived > 0)
      .sort((a, b) => b.score - a.score || (b.metrics.ratingsReceived ?? 0) - (a.metrics.ratingsReceived ?? 0));

    entries = scored.map((item, idx) => ({
      rank: idx + 1,
      userId: item.userId,
      handle: item.handle,
      displayName: item.displayName,
      avatarUrl: item.avatarUrl,
      role: item.role,
      isVerified: item.isVerified,
      cityName: item.cityName,
      citySlug: item.citySlug,
      score: item.score,
      isReleaseNightQualifier: category === "ARTIST" && period === "MONTHLY" && idx < 3,
      metrics: item.metrics,
    }));
  } else {
    const reviewers = await prisma.user.findMany({
      where: {
        role: { in: ["REVIEWER", "ARTIST", "PHOTOGRAPHER"] },
        ...(cityFilter ? { homeCityId: cityFilter.id } : {}),
      },
      include: {
        homeCity: true,
        reviews: {
          where: {
            createdAt: { gte: since },
            ...(cityFilter ? { post: { cityId: cityFilter.id } } : {}),
          },
        },
      },
    });

    const scored = reviewers
      .filter((u) => u.role === "REVIEWER" || u.reviews.length >= 2)
      .map((u) => {
        const ratingsCount = u.reviews.length;
        const detailedCritiquesCount = u.reviews.filter(
          (r) => r.body.trim().length >= 25
        ).length;
        const reviewLikesReceived = u.reviews.reduce((sum, r) => sum + r.likeCount, 0);
        const calc = calculateReviewerScore({
          ratingsCount,
          detailedCritiquesCount,
          reviewLikesReceived,
        });

        return {
          userId: u.id,
          handle: u.handle,
          displayName: u.displayName,
          avatarUrl: u.avatarUrl,
          role: u.role,
          isVerified: u.isVerified,
          cityName: u.homeCity?.name ?? null,
          citySlug: u.homeCity?.slug ?? null,
          score: calc.totalScore,
          metrics: {
            ratingsGiven: ratingsCount,
            detailedCritiques: detailedCritiquesCount,
            reviewLikesReceived,
            likeBonusPoints: calc.likeBonusPoints,
          },
        };
      })
      .filter((item) => (item.metrics.ratingsGiven ?? 0) > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          (b.metrics.reviewLikesReceived ?? 0) - (a.metrics.reviewLikesReceived ?? 0)
      );

    entries = scored.map((item, idx) => ({
      rank: idx + 1,
      userId: item.userId,
      handle: item.handle,
      displayName: item.displayName,
      avatarUrl: item.avatarUrl,
      role: item.role,
      isVerified: item.isVerified,
      cityName: item.cityName,
      citySlug: item.citySlug,
      score: item.score,
      isReleaseNightQualifier: false,
      metrics: item.metrics,
    }));
  }

  const rewardsRaw = await prisma.contestReward.findMany({
    where: {
      isActive: true,
      category,
      period,
      ...(cityFilter ? { OR: [{ cityId: cityFilter.id }, { cityId: null }] } : {}),
    },
    include: {
      sponsor: true,
      city: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const rewards = rewardsRaw.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    rankRange: r.rankRange,
    sponsorName: r.sponsor.name,
    sponsorLogoUrl: r.sponsor.logoUrl,
    sponsorCategory: r.sponsor.category,
    cityName: r.city?.name ?? null,
  }));

  return {
    category,
    period,
    citySlug,
    entries,
    rewards,
  };
}
