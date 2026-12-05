import { prisma } from "@/lib/prisma";

export async function ensureActiveBattle() {
  let active = await prisma.wallBattle.findFirst({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });

  if (!active) {
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + 30);

    active = await prisma.wallBattle.create({
      data: {
        slug: "neon-concrete-clash",
        title: "Battle #01: Neon Concrete Clash",
        theme: "Neon Concrete — Rep Your City",
        description:
          "Hamilton vs. Toronto vs. Niagara Falls crews compete head-to-head on high-impact neon lettering, mural character work, and live street photography.",
        prizePool: "$500 Founding Sponsor Paint & Apparel Pack",
        sponsorName: "Founding Hamilton Partners",
        endsAt,
        status: "ACTIVE",
      },
    });
  }

  const entryCount = await prisma.wallBattleEntry.count({
    where: { battleId: active.id },
  });

  if (entryCount === 0) {
    const seedPosts = await prisma.post.findMany({
      orderBy: [{ avgRating: "desc" }, { ratingCount: "desc" }, { createdAt: "desc" }],
      take: 9,
      select: { id: true, authorId: true, cityId: true },
    });

    const seenCities = new Set<string>();
    const picked: typeof seedPosts = [];

    for (const p of seedPosts) {
      if (!seenCities.has(p.cityId)) {
        picked.push(p);
        seenCities.add(p.cityId);
      }
      if (picked.length >= 6) break;
    }

    for (const p of seedPosts) {
      if (picked.length >= 6) break;
      if (!picked.some((x) => x.id === p.id)) {
        picked.push(p);
      }
    }

    for (const p of picked) {
      await prisma.wallBattleEntry
        .create({
          data: {
            battleId: active.id,
            postId: p.id,
            userId: p.authorId,
            cityId: p.cityId,
            voteCount: Math.max(1, Math.round(5 - picked.indexOf(p) * 0.5)),
          },
        })
        .catch(() => undefined);
    }
  }

  return active;
}

export async function getBattleArenaData(viewerId?: string | null) {
  const battle = await ensureActiveBattle();

  const [cities, entries, myPosts] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.wallBattleEntry.findMany({
      where: { battleId: battle.id },
      orderBy: [{ voteCount: "desc" }, { createdAt: "desc" }],
      include: {
        city: { select: { id: true, slug: true, name: true } },
        user: { select: { id: true, handle: true, displayName: true, avatarUrl: true, role: true } },
        post: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
            avgRating: true,
            ratingCount: true,
            postType: true,
          },
        },
        votes: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
      },
    }),
    viewerId
      ? prisma.post.findMany({
          where: { authorId: viewerId },
          orderBy: { createdAt: "desc" },
          take: 20,
          select: { id: true, title: true, cityId: true, imageUrl: true },
        })
      : Promise.resolve([]),
  ]);

  const cityMap = new Map<
    string,
    { cityId: string; slug: string; name: string; totalVotes: number; entryCount: number }
  >();

  for (const c of cities) {
    cityMap.set(c.id, {
      cityId: c.id,
      slug: c.slug,
      name: c.name,
      totalVotes: 0,
      entryCount: 0,
    });
  }

  for (const e of entries) {
    const bucket = cityMap.get(e.city.id);
    if (bucket) {
      bucket.totalVotes += e.voteCount;
      bucket.entryCount += 1;
    }
  }

  const cityStandings = Array.from(cityMap.values()).sort(
    (a, b) => b.totalVotes - a.totalVotes || b.entryCount - a.entryCount
  );

  const formattedEntries = entries.map((e) => ({
    id: e.id,
    voteCount: e.voteCount,
    votedByMe: Array.isArray(e.votes) ? e.votes.length > 0 : false,
    city: e.city,
    user: e.user,
    post: e.post,
  }));

  const enteredPostIds = new Set(entries.map((e) => e.post.id));

  return {
    battle: {
      id: battle.id,
      slug: battle.slug,
      title: battle.title,
      theme: battle.theme,
      description: battle.description,
      prizePool: battle.prizePool,
      sponsorName: battle.sponsorName,
      endsAt: battle.endsAt.toISOString(),
      status: battle.status,
    },
    cityStandings,
    entries: formattedEntries,
    eligiblePosts: myPosts.filter((p) => !enteredPostIds.has(p.id)),
  };
}
