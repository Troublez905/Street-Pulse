import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { getBattleArenaData } from "@/lib/battles";

export async function GET() {
  try {
    const session = await getAuthSession();
    const data = await getBattleArenaData(session?.user?.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/battles error:", err);
    return NextResponse.json({ error: "Failed to load battles" }, { status: 500 });
  }
}
