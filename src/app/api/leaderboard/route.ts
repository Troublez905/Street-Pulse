import { NextRequest, NextResponse } from "next/server";
import {
  LEADERBOARD_CATEGORIES,
  LEADERBOARD_PERIODS,
  type LeaderboardCategory,
  type LeaderboardPeriod,
} from "@/lib/constants";
import { getLeaderboard } from "@/lib/leaderboard";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryParam = (searchParams.get("category") || "ARTIST").toUpperCase();
    const periodParam = (searchParams.get("period") || "MONTHLY").toUpperCase();
    const citySlug = searchParams.get("city") || "all";

    const category: LeaderboardCategory = LEADERBOARD_CATEGORIES.includes(
      categoryParam as LeaderboardCategory
    )
      ? (categoryParam as LeaderboardCategory)
      : "ARTIST";

    const period: LeaderboardPeriod = LEADERBOARD_PERIODS.includes(
      periodParam as LeaderboardPeriod
    )
      ? (periodParam as LeaderboardPeriod)
      : "MONTHLY";

    const result = await getLeaderboard({ category, period, citySlug });
    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/leaderboard error:", err);
    return NextResponse.json({ error: "Failed to load leaderboard" }, { status: 500 });
  }
}
