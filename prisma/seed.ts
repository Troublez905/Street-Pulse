import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function writeSeedSvg(filename: string, svg: string): string {
  const dir = path.join(process.cwd(), "public", "seed");
  const targetPath = path.join(dir, filename);
  if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(targetPath, svg, "utf8");
  }
  return `/seed/${filename}`;
}

function makeAvatarSvg(initials: string, bg1: string, bg2: string, ring: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="120" fill="#0B0B14"/>
  <circle cx="120" cy="120" r="106" fill="url(#g)" opacity="0.9"/>
  <circle cx="120" cy="120" r="108" fill="none" stroke="${ring}" stroke-width="8"/>
  <path d="M25 170 Q80 140 120 175 T215 160" fill="none" stroke="#08080F" stroke-width="10" opacity="0.35"/>
  <text x="120" y="138" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="74" font-weight="900" fill="#FFFFFF" stroke="#08080F" stroke-width="4">${initials}</text>
</svg>`;
}

function makeGraffitiSvg(opts: {
  title: string;
  tag: string;
  city: string;
  c1: string;
  c2: string;
  c3: string;
  variant: "mural" | "wildstyle" | "photo" | "graphic" | "stencil";
}): string {
  const { title, tag, city, c1, c2, c3, variant } = opts;
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const safeTag = tag.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const brickLines = Array.from({ length: 10 }, (_, idx) => {
    const y = 70 + idx * 55;
    return `<line x1="0" y1="${y}" x2="1200" y2="${y}" stroke="#1E1E30" stroke-width="2" opacity="0.45"/>`;
  }).join("");

  const overlay =
    variant === "photo"
      ? `<rect x="42" y="42" width="1116" height="666" rx="14" fill="none" stroke="${c3}" stroke-width="3" stroke-dasharray="18 10" opacity="0.7"/>
         <circle cx="1095" cy="105" r="24" fill="${c1}" opacity="0.9"/>
         <circle cx="1095" cy="105" r="10" fill="#08080F"/>
         <text x="80" y="96" font-family="monospace" font-size="22" fill="${c3}">35MM STREET CAPTURE // ${city.toUpperCase()}</text>`
      : variant === "graphic"
      ? `<polygon points="600,80 1050,650 150,650" fill="none" stroke="${c2}" stroke-width="12" opacity="0.45"/>
         <circle cx="600" cy="360" r="210" fill="none" stroke="${c1}" stroke-width="10" opacity="0.55"/>
         <text x="80" y="96" font-family="monospace" font-size="22" fill="${c2}">DIGITAL VECTOR GRAPHIC // ${city.toUpperCase()}</text>`
      : `<path d="M90 540 C240 420, 420 620, 610 490 S950 400, 1110 530" fill="none" stroke="${c2}" stroke-width="24" stroke-linecap="round" opacity="0.6"/>
         <path d="M120 220 Q360 110 600 240 T1080 200" fill="none" stroke="${c3}" stroke-width="16" stroke-linecap="round" opacity="0.55"/>
         <text x="80" y="96" font-family="monospace" font-size="22" fill="${c3}">LIVE WALL PIECE // ${city.toUpperCase()}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A0A14"/>
      <stop offset="55%" stop-color="#151326"/>
      <stop offset="100%" stop-color="#0B0B14"/>
    </linearGradient>
    <linearGradient id="spray" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="50%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="750" fill="url(#bg)"/>
  ${brickLines}
  <circle cx="240" cy="240" r="210" fill="${c1}" opacity="0.18"/>
  <circle cx="930" cy="490" r="240" fill="${c3}" opacity="0.16"/>
  <circle cx="620" cy="370" r="190" fill="${c2}" opacity="0.14"/>
  ${overlay}
  <g transform="translate(600, 355) rotate(-4)">
    <text x="0" y="0" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="112" font-weight="900" fill="url(#spray)" stroke="#06060B" stroke-width="14" paint-order="stroke">${safeTag}</text>
    <path d="M-260 28 L-260 88 M-140 24 L-140 105 M40 28 L40 94 M210 25 L210 112" stroke="${c1}" stroke-width="11" stroke-linecap="round"/>
    <path d="M-40 26 L-40 82 M140 26 L140 76" stroke="${c2}" stroke-width="9" stroke-linecap="round"/>
  </g>
  <rect x="64" y="600" width="1072" height="92" rx="16" fill="#08080F" fill-opacity="0.86" stroke="${c1}" stroke-width="3"/>
  <text x="96" y="646" font-family="Arial, sans-serif" font-size="30" font-weight="800" fill="#FFFFFF">${safeTitle}</text>
  <text x="96" y="676" font-family="monospace" font-size="18" fill="${c2}">STREET PULSE // ${city.toUpperCase()}</text>
</svg>`;
}

function makeSponsorLogoSvg(name: string, c1: string, c2: string): string {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="36" fill="#10101B" stroke="${c1}" stroke-width="8"/>
  <polygon points="120,28 210,192 30,192" fill="${c2}" opacity="0.22"/>
  <text x="120" y="140" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="64" fill="${c1}">${initials}</text>
</svg>`;
}

function daysAgo(days: number, hours = 0): Date {
  return new Date(Date.now() - (days * 24 + hours) * 60 * 60 * 1000);
}

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function main() {
  if (process.argv.includes("--if-empty")) {
    const cityCount = await prisma.city.count();
    if (cityCount > 0) {
      console.log("Database already seeded, skipping.");
      return;
    }
  }

  console.log("Seeding Street Pulse database...");

  // Clear existing data in dependency order
  await prisma.report.deleteMany();
  await prisma.eventRsvp.deleteMany();
  await prisma.releaseNightArtist.deleteMany();
  await prisma.releaseNightEvent.deleteMany();
  await prisma.contestReward.deleteMany();
  await prisma.reviewLike.deleteMany();
  await prisma.review.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.spot.deleteMany();
  await prisma.sponsor.deleteMany();
  await prisma.user.deleteMany();
  await prisma.city.deleteMany();

  // Default fallback SVGs
  writeSeedSvg("avatar-default.svg", makeAvatarSvg("SP", "#FF1E8E", "#A855F7", "#FFD400"));
  writeSeedSvg("sponsor-default.svg", makeSponsorLogoSvg("SP", "#FFD400", "#FF1E8E"));

  // 1. Starter Cities
  const hamilton = await prisma.city.create({
    data: {
      slug: "hamilton",
      name: "Hamilton",
      region: "Ontario",
      country: "Canada",
      centerLat: 43.2557,
      centerLng: -79.8711,
      defaultZoom: 13,
      isActive: true,
    },
  });

  const toronto = await prisma.city.create({
    data: {
      slug: "toronto",
      name: "Toronto",
      region: "Ontario",
      country: "Canada",
      centerLat: 43.6532,
      centerLng: -79.3832,
      defaultZoom: 12,
      isActive: true,
    },
  });

  const niagara = await prisma.city.create({
    data: {
      slug: "niagara-falls",
      name: "Niagara Falls",
      region: "Ontario",
      country: "Canada",
      centerLat: 43.0896,
      centerLng: -79.0849,
      defaultZoom: 13,
      isActive: true,
    },
  });

  // 2. Users (Artists, Photographers, Reviewers, Admin)
  const kaze = await prisma.user.create({
    data: {
      email: "kaze@streetpulse.local",
      handle: "kaze905",
      displayName: "KAZE 905",
      role: "ARTIST",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-kaze.svg", makeAvatarSvg("KZ", "#FF1E8E", "#FF3131", "#FFD400")),
      bannerUrl: "/brand/hero-neon-alley.png",
      bio: "Hammer-town wildstyle & character murals. Painting brick alleys from James St N to Rush Lane.",
      crewName: "Steel Crown Crew",
      styleTagsJson: JSON.stringify(["Wildstyle", "Mural", "Character"]),
      instagramUrl: "https://instagram.com/kaze905",
      homeCityId: hamilton.id,
      isVerified: true,
    },
  });

  const nyx = await prisma.user.create({
    data: {
      email: "nyx@streetpulse.local",
      handle: "nyx_burner",
      displayName: "NYX Burner",
      role: "ARTIST",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-nyx.svg", makeAvatarSvg("NX", "#A855F7", "#FF1E8E", "#00E5FF")),
      bannerUrl: "/brand/banner-nights.png",
      bio: "Neon chrome burners, crisp fades, and digital street graphics across Toronto & Hamilton.",
      crewName: "Pulse Syndicate",
      styleTagsJson: JSON.stringify(["Burner", "Digital Graphic", "Mural"]),
      homeCityId: toronto.id,
      isVerified: true,
    },
  });

  const vandal = await prisma.user.create({
    data: {
      email: "vandal@streetpulse.local",
      handle: "vandal_chrome",
      displayName: "Vandal Chrome",
      role: "ARTIST",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-vandal.svg", makeAvatarSvg("VC", "#FFD400", "#FF3131", "#FFFFFF")),
      bannerUrl: "/brand/hero-urban-vibes.png",
      bio: "Heavy outlines, throw-ups, and legal wall productions across the Horseshoe.",
      crewName: "Niagara Rust",
      styleTagsJson: JSON.stringify(["Throw-Up", "Burner", "Calligraffiti"]),
      homeCityId: niagara.id,
      isVerified: true,
    },
  });

  const solaris = await prisma.user.create({
    data: {
      email: "solaris@streetpulse.local",
      handle: "solaris_wild",
      displayName: "Solaris Wild",
      role: "ARTIST",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-solaris.svg", makeAvatarSvg("SW", "#00E5FF", "#FF1E8E", "#FFD400")),
      bannerUrl: "/brand/hero-neon-alley.png",
      bio: "Large-scale portraits, spray stencils, and high-contrast alley walls.",
      crewName: "Queen St Paint",
      styleTagsJson: JSON.stringify(["Stencil", "Mural", "Character"]),
      homeCityId: toronto.id,
      isVerified: false,
    },
  });

  const lensSteel = await prisma.user.create({
    data: {
      email: "lens@streetpulse.local",
      handle: "lens_steeltown",
      displayName: "Devon // Steeltown Lens",
      role: "PHOTOGRAPHER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-lens.svg", makeAvatarSvg("DS", "#00E5FF", "#1D4ED8", "#FFD400")),
      bannerUrl: "/brand/banner-nights.png",
      bio: "Documenting every fresh Hamilton & Burlington alley piece before the buff hits.",
      cameraGear: "Sony A7IV + 24-70mm GM II",
      homeCityId: hamilton.id,
      isVerified: true,
    },
  });

  const alleyShutter = await prisma.user.create({
    data: {
      email: "shutter@streetpulse.local",
      handle: "alley_shutter",
      displayName: "Maya // Alley Shutter",
      role: "PHOTOGRAPHER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-shutter.svg", makeAvatarSvg("AS", "#00E5FF", "#A855F7", "#FF1E8E")),
      bannerUrl: "/brand/hero-urban-vibes.png",
      bio: "Night-rain reflections and Toronto laneway graffiti archives.",
      cameraGear: "Fujifilm X-T5 + 16mm f/1.4",
      homeCityId: toronto.id,
      isVerified: true,
    },
  });

  const fallsFrame = await prisma.user.create({
    data: {
      email: "falls@streetpulse.local",
      handle: "falls_frame",
      displayName: "Nico // Falls Frame",
      role: "PHOTOGRAPHER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-falls.svg", makeAvatarSvg("FF", "#22C55E", "#00E5FF", "#FFD400")),
      bannerUrl: "/brand/hero-neon-alley.png",
      bio: "Capturing Niagara Falls underpasses, Queen St murals, and live wall jams.",
      cameraGear: "Canon R6 + 35mm f/1.8",
      homeCityId: niagara.id,
      isVerified: true,
    },
  });

  const concrete35 = await prisma.user.create({
    data: {
      email: "concrete@streetpulse.local",
      handle: "concrete_35mm",
      displayName: "Concrete 35mm",
      role: "PHOTOGRAPHER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-c35.svg", makeAvatarSvg("35", "#334155", "#00E5FF", "#FFFFFF")),
      bannerUrl: "/brand/banner-nights.png",
      bio: "Analog 35mm film rolls of Ontario concrete culture.",
      cameraGear: "Nikon FM2 + Cinestill 800T",
      homeCityId: toronto.id,
      isVerified: false,
    },
  });

  const muralCritic = await prisma.user.create({
    data: {
      email: "critic@streetpulse.local",
      handle: "mural_critic",
      displayName: "Tariq // Mural Critic",
      role: "REVIEWER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-critic.svg", makeAvatarSvg("MC", "#A855F7", "#6366F1", "#FFD400")),
      bio: "Breaking down letter structure, can control, color transitions, and wall placement.",
      homeCityId: hamilton.id,
      isVerified: true,
    },
  });

  const canInspector = await prisma.user.create({
    data: {
      email: "inspector@streetpulse.local",
      handle: "can_inspector",
      displayName: "Elena // Can Inspector",
      role: "REVIEWER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-inspector.svg", makeAvatarSvg("CI", "#A855F7", "#FF1E8E", "#FFFFFF")),
      bio: "Honest 1-5 star critiques on fades, drips, and photographic framing across the GTHA.",
      homeCityId: toronto.id,
      isVerified: true,
    },
  });

  const wallScout = await prisma.user.create({
    data: {
      email: "scout@streetpulse.local",
      handle: "wall_scout",
      displayName: "Jules // Wall Scout",
      role: "REVIEWER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-scout.svg", makeAvatarSvg("WS", "#7C3AED", "#00E5FF", "#FFD400")),
      bio: "Weekend mural walker rating fresh walls from Hamilton to the Falls.",
      homeCityId: niagara.id,
      isVerified: false,
    },
  });

  const streetJudge = await prisma.user.create({
    data: {
      email: "judge@streetpulse.local",
      handle: "street_judge",
      displayName: "Sam // Street Judge",
      role: "REVIEWER",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-judge.svg", makeAvatarSvg("SJ", "#9333EA", "#FF3131", "#FFD400")),
      bio: "Supporting real artists, spotting crisp photography, and keeping Wall Rank fair.",
      homeCityId: hamilton.id,
      isVerified: false,
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: "admin@streetpulse.local",
      handle: "streetpulse_admin",
      displayName: "Street Pulse HQ",
      role: "ADMIN",
      onboarded: true,
      avatarUrl: writeSeedSvg("avatar-admin.svg", makeAvatarSvg("HQ", "#FFD400", "#FF1E8E", "#00E5FF")),
      bio: "Official Street Pulse city curator, sponsor coordinator, and Release Night host.",
      homeCityId: hamilton.id,
      isVerified: true,
    },
  });

  // 3. Sponsors
  const ironCanSupply = await prisma.sponsor.create({
    data: {
      name: "Iron Can Supply Co.",
      slug: "iron-can-supply",
      category: "ART_SUPPLIES",
      logoUrl: writeSeedSvg("sponsor-iron.svg", makeSponsorLogoSvg("Iron Can", "#FF1E8E", "#FFD400")),
      websiteUrl: "https://example.com/iron-can",
      description: "Hamilton's dedicated spray paint, caps, markers, and blackbook supply headquarters.",
      cityId: hamilton.id,
      address: "214 James St N, Hamilton, ON",
      lat: 43.2622,
      lng: -79.8665,
      tier: "PREMIER",
      status: "ACTIVE",
      contactEmail: "sponsors@ironcansupply.local",
    },
  });

  const concreteThreadz = await prisma.sponsor.create({
    data: {
      name: "Concrete Threadz Streetwear",
      slug: "concrete-threadz",
      category: "CLOTHING",
      logoUrl: writeSeedSvg("sponsor-threadz.svg", makeSponsorLogoSvg("Concrete Threadz", "#00E5FF", "#A855F7")),
      websiteUrl: "https://example.com/concrete-threadz",
      description: "Independent Canadian streetwear, heavyweight hoodies, and artist-collab capsule drops.",
      cityId: toronto.id,
      address: "488 Queen St W, Toronto, ON",
      lat: 43.6486,
      lng: -79.4004,
      tier: "PREMIER",
      status: "ACTIVE",
      contactEmail: "collabs@concretethreadz.local",
    },
  });

  const fallsPigment = await prisma.sponsor.create({
    data: {
      name: "Falls Pigment & Frame",
      slug: "falls-pigment",
      category: "ART_SUPPLIES",
      logoUrl: writeSeedSvg("sponsor-falls.svg", makeSponsorLogoSvg("Falls Pigment", "#FFD400", "#22C55E")),
      websiteUrl: "https://example.com/falls-pigment",
      description: "Artist acrylics, low-pressure cans, and archival street-photo printing in Niagara.",
      cityId: niagara.id,
      address: "4512 Queen St, Niagara Falls, ON",
      lat: 43.1066,
      lng: -79.0644,
      tier: "FEATURED",
      status: "ACTIVE",
      contactEmail: "hello@fallspigment.local",
    },
  });

  const alleyBrewHouse = await prisma.sponsor.create({
    data: {
      name: "Barton Brickyard Studio",
      slug: "barton-brickyard",
      category: "VENUE",
      logoUrl: writeSeedSvg("sponsor-brickyard.svg", makeSponsorLogoSvg("Brickyard", "#FF3131", "#FFD400")),
      websiteUrl: "https://example.com/brickyard",
      description: "Community gallery courtyard & sanctioned sponsor wall hosting monthly Release Nights.",
      cityId: hamilton.id,
      address: "330 Barton St E, Hamilton, ON",
      lat: 43.2589,
      lng: -79.8522,
      tier: "FEATURED",
      status: "ACTIVE",
      contactEmail: "events@brickyard.local",
    },
  });

  // 4. Spots (12 real-area mapped walls across Hamilton, Toronto, Niagara Falls)
  const hamJamesSpot = await prisma.spot.create({
    data: {
      cityId: hamilton.id,
      title: "James St N Brick Alley",
      neighborhood: "James North",
      addressHint: "Behind 214 James St N",
      lat: 43.2624,
      lng: -79.8661,
      locationPrecision: "EXACT",
      wallType: "COMMISSIONED",
      status: "ACTIVE",
      createdById: kaze.id,
    },
  });

  const hamBartonSpot = await prisma.spot.create({
    data: {
      cityId: hamilton.id,
      title: "Barton Brickyard Sponsor Wall",
      neighborhood: "Barton Village",
      addressHint: "330 Barton St E Courtyard",
      lat: 43.2589,
      lng: -79.8522,
      locationPrecision: "EXACT",
      wallType: "SPONSOR_WALL",
      status: "ACTIVE",
      sponsorId: alleyBrewHouse.id,
      createdById: adminUser.id,
    },
  });

  const hamCannonSpot = await prisma.spot.create({
    data: {
      cityId: hamilton.id,
      title: "Cannon St Legal Concrete",
      neighborhood: "Beasley",
      addressHint: "Cannon St E & Ferguson Ave N",
      lat: 43.2571,
      lng: -79.8602,
      locationPrecision: "INTERSECTION",
      wallType: "LEGAL_WALL",
      status: "ACTIVE",
      createdById: lensSteel.id,
    },
  });

  const hamGageSpot = await prisma.spot.create({
    data: {
      cityId: hamilton.id,
      title: "Gage Tunnel Overpass",
      neighborhood: "Crown Point",
      addressHint: "Near Gage Ave N rail underpass",
      lat: 43.2512,
      lng: -79.8286,
      locationPrecision: "INTERSECTION",
      wallType: "STREET_SIGHTING",
      status: "ACTIVE",
      createdById: lensSteel.id,
    },
  });

  const torRushSpot = await prisma.spot.create({
    data: {
      cityId: toronto.id,
      title: "Rush Lane (Graffiti Alley)",
      neighborhood: "Queen West",
      addressHint: "Rush Ln, Spadina to Portland",
      lat: 43.6479,
      lng: -79.3991,
      locationPrecision: "EXACT",
      wallType: "LEGAL_WALL",
      status: "ACTIVE",
      createdById: nyx.id,
    },
  });

  const torKensingtonSpot = await prisma.spot.create({
    data: {
      cityId: toronto.id,
      title: "Kensington Market Shutter Wall",
      neighborhood: "Kensington Market",
      addressHint: "Augusta Ave & Baldwin St",
      lat: 43.6547,
      lng: -79.4024,
      locationPrecision: "EXACT",
      wallType: "COMMISSIONED",
      status: "ACTIVE",
      createdById: alleyShutter.id,
    },
  });

  const torUnderpassSpot = await prisma.spot.create({
    data: {
      cityId: toronto.id,
      title: "Underpass Park Pillars",
      neighborhood: "Corktown",
      addressHint: "Lower River St under Eastern Ave",
      lat: 43.6552,
      lng: -79.3547,
      locationPrecision: "EXACT",
      wallType: "LEGAL_WALL",
      status: "ACTIVE",
      createdById: solaris.id,
    },
  });

  const torOssingtonSpot = await prisma.spot.create({
    data: {
      cityId: toronto.id,
      title: "Ossington Laneway Garage",
      neighborhood: "Ossington",
      addressHint: "Ossington Ave & Dundas St W",
      lat: 43.6494,
      lng: -79.4202,
      locationPrecision: "INTERSECTION",
      wallType: "SPONSOR_WALL",
      status: "ACTIVE",
      sponsorId: concreteThreadz.id,
      createdById: concrete35.id,
    },
  });

  const niaQueenSpot = await prisma.spot.create({
    data: {
      cityId: niagara.id,
      title: "Queen St Arts District Wall",
      neighborhood: "Downtown Queen St",
      addressHint: "4512 Queen St Side Wall",
      lat: 43.1066,
      lng: -79.0644,
      locationPrecision: "EXACT",
      wallType: "SPONSOR_WALL",
      status: "ACTIVE",
      sponsorId: fallsPigment.id,
      createdById: vandal.id,
    },
  });

  const niaVictoriaSpot = await prisma.spot.create({
    data: {
      cityId: niagara.id,
      title: "Victoria Ave Alleyway",
      neighborhood: "Victoria Centre",
      addressHint: "Victoria Ave & Morrison St",
      lat: 43.0998,
      lng: -79.0772,
      locationPrecision: "INTERSECTION",
      wallType: "STREET_SIGHTING",
      status: "ACTIVE",
      createdById: fallsFrame.id,
    },
  });

  const niaCliftonSpot = await prisma.spot.create({
    data: {
      cityId: niagara.id,
      title: "River Road Rail Retaining Wall",
      neighborhood: "Whirlpool",
      addressHint: "River Rd & Bridge St",
      lat: 43.1104,
      lng: -79.0609,
      locationPrecision: "INTERSECTION",
      wallType: "LEGAL_WALL",
      status: "ACTIVE",
      createdById: vandal.id,
    },
  });

  const niaLundySpot = await prisma.spot.create({
    data: {
      cityId: niagara.id,
      title: "Lundy's Lane Skatepark Wall",
      neighborhood: "Lundy's Lane",
      addressHint: "Main St & Lundy's Ln",
      lat: 43.0891,
      lng: -79.0974,
      locationPrecision: "EXACT",
      wallType: "COMMISSIONED",
      status: "ACTIVE",
      createdById: fallsFrame.id,
    },
  });

  // 5. Posts (spread across Weekly <= 6 days, Monthly <= 25 days, Yearly > 45 days)
  const postSpecs = [
    {
      id: "post-01",
      authorId: kaze.id,
      postType: "ARTIST_PIECE",
      spotId: hamJamesSpot.id,
      cityId: hamilton.id,
      title: "Steel City Crown Wildstyle",
      description: "Full 28-foot wildstyle burner laid down on James North brick with high-contrast magenta arrows and gold crown highlights.",
      tags: ["Wildstyle", "Mural"],
      tagText: "KAZE",
      colors: ["#FF1E8E", "#FFD400", "#00E5FF"],
      variant: "wildstyle" as const,
      createdAt: daysAgo(1, 6),
    },
    {
      id: "post-02",
      authorId: nyx.id,
      postType: "ARTIST_PIECE",
      spotId: torRushSpot.id,
      cityId: toronto.id,
      title: "Rush Lane Electric Pulse",
      description: "Chrome-and-magenta heartbeat letters wrapping the east corner of Graffiti Alley.",
      tags: ["Burner", "Wildstyle"],
      tagText: "NYX",
      colors: ["#FF1E8E", "#A855F7", "#00E5FF"],
      variant: "mural" as const,
      createdAt: daysAgo(2, 4),
    },
    {
      id: "post-03",
      authorId: vandal.id,
      postType: "ARTIST_PIECE",
      spotId: niaQueenSpot.id,
      cityId: niagara.id,
      title: "Mist & Chrome Throw-Up",
      description: "Layered gold chrome fill with razor-sharp crimson drop shadow on the Falls Pigment side wall.",
      tags: ["Throw-Up", "Burner"],
      tagText: "VANDAL",
      colors: ["#FFD400", "#FF3131", "#FF1E8E"],
      variant: "wildstyle" as const,
      createdAt: daysAgo(3, 2),
    },
    {
      id: "post-04",
      authorId: lensSteel.id,
      postType: "PHOTOGRAPH",
      spotId: hamJamesSpot.id,
      cityId: hamilton.id,
      creditedArtistId: kaze.id,
      creditedArtistName: "KAZE 905",
      title: "James North Rain Reflections",
      description: "Shot just after midnight rainfall so the neon streetlamp reflects Kaze's magenta wildstyle on wet asphalt.",
      tags: ["Wildstyle", "Mural"],
      tagText: "RAIN SHOT",
      colors: ["#00E5FF", "#FF1E8E", "#FFD400"],
      variant: "photo" as const,
      createdAt: daysAgo(1, 14),
    },
    {
      id: "post-05",
      authorId: alleyShutter.id,
      postType: "PHOTOGRAPH",
      spotId: torRushSpot.id,
      cityId: toronto.id,
      creditedArtistId: nyx.id,
      creditedArtistName: "NYX Burner",
      title: "Golden Hour in Rush Lane",
      description: "Low-angle 16mm capture catching sunlit brick texture across the latest Rush Lane wall turnover.",
      tags: ["Burner"],
      tagText: "RUSH LN",
      colors: ["#FFD400", "#FF1E8E", "#00E5FF"],
      variant: "photo" as const,
      createdAt: daysAgo(2, 18),
    },
    {
      id: "post-06",
      authorId: fallsFrame.id,
      postType: "PHOTOGRAPH",
      spotId: niaVictoriaSpot.id,
      cityId: niagara.id,
      creditedArtistName: "Unknown Niagara Crew",
      title: "Victoria Ave Alley Stencil Run",
      description: "Found this crisp multi-layer skull stencil tucked behind the old cinema loading bay.",
      tags: ["Stencil", "Character"],
      tagText: "VICTORIA",
      colors: ["#00E5FF", "#22C55E", "#FFD400"],
      variant: "photo" as const,
      createdAt: daysAgo(4, 3),
    },
    {
      id: "post-07",
      authorId: kaze.id,
      postType: "ARTIST_GRAPHIC",
      spotId: null,
      cityId: hamilton.id,
      title: "Hammer Crown Vector Concept",
      description: "Digital vector study for our next Release Night merchandise drop & brickyard wall layout.",
      tags: ["Digital Graphic", "Character"],
      tagText: "CROWN",
      colors: ["#FFD400", "#FF1E8E", "#FF3131"],
      variant: "graphic" as const,
      createdAt: daysAgo(9),
    },
    {
      id: "post-08",
      authorId: solaris.id,
      postType: "ARTIST_PIECE",
      spotId: torUnderpassSpot.id,
      cityId: toronto.id,
      title: "Corktown Pillar Guardian",
      description: "Two-sided pillar portrait blended with spray-can splatter and cyan halo lines.",
      tags: ["Character", "Mural"],
      tagText: "SOLARIS",
      colors: ["#00E5FF", "#FFD400", "#FF1E8E"],
      variant: "mural" as const,
      createdAt: daysAgo(11),
    },
    {
      id: "post-09",
      authorId: nyx.id,
      postType: "ARTIST_PIECE",
      spotId: hamBartonSpot.id,
      cityId: hamilton.id,
      title: "Barton Brickyard Collab Panel",
      description: "Warm-up burner on the Barton Brickyard wall ahead of next month's Hamilton Release Night.",
      tags: ["Burner", "Calligraffiti"],
      tagText: "BRICKYARD",
      colors: ["#FF3131", "#FFD400", "#FF1E8E"],
      variant: "wildstyle" as const,
      createdAt: daysAgo(14),
    },
    {
      id: "post-10",
      authorId: concrete35.id,
      postType: "PHOTOGRAPH",
      spotId: torKensingtonSpot.id,
      cityId: toronto.id,
      creditedArtistId: solaris.id,
      creditedArtistName: "Solaris Wild",
      title: "Kensington Roll-Down Gate (35mm)",
      description: "Cinestill 800T frame of Kensington Market shutters before morning vendors open.",
      tags: ["Character", "Wheatpaste"],
      tagText: "800T FILM",
      colors: ["#FF1E8E", "#00E5FF", "#FFD400"],
      variant: "photo" as const,
      createdAt: daysAgo(15),
    },
    {
      id: "post-11",
      authorId: lensSteel.id,
      postType: "PHOTOGRAPH",
      spotId: hamCannonSpot.id,
      cityId: hamilton.id,
      creditedArtistId: kaze.id,
      creditedArtistName: "KAZE 905",
      title: "Cannon Legal Concrete Jam",
      description: "Wide shot of four fresh burners spanning the Cannon Street legal strip.",
      tags: ["Wildstyle", "Throw-Up"],
      tagText: "CANNON ST",
      colors: ["#22C55E", "#FFD400", "#FF1E8E"],
      variant: "photo" as const,
      createdAt: daysAgo(18),
    },
    {
      id: "post-12",
      authorId: vandal.id,
      postType: "ARTIST_PIECE",
      spotId: niaCliftonSpot.id,
      cityId: niagara.id,
      title: "Whirlpool Retaining Burner",
      description: "Clean silver-and-cyan blockbusters overlooking the gorge rail corridor.",
      tags: ["Burner", "Throw-Up"],
      tagText: "GORGE",
      colors: ["#00E5FF", "#FFFFFF", "#FF1E8E"],
      variant: "wildstyle" as const,
      createdAt: daysAgo(21),
    },
    {
      id: "post-13",
      authorId: solaris.id,
      postType: "ARTIST_GRAPHIC",
      spotId: null,
      cityId: toronto.id,
      title: "Concrete Halo Sticker Sheet",
      description: "Print-ready urban character sticker graphic built for Toronto street drops.",
      tags: ["Digital Graphic", "Stencil"],
      tagText: "HALO",
      colors: ["#A855F7", "#00E5FF", "#FFD400"],
      variant: "graphic" as const,
      createdAt: daysAgo(52),
    },
    {
      id: "post-14",
      authorId: kaze.id,
      postType: "ARTIST_PIECE",
      spotId: hamGageSpot.id,
      cityId: hamilton.id,
      title: "Gage Overpass Autumn Piece",
      description: "Early-year wildstyle piece still holding clean lines inside the Gage tunnel.",
      tags: ["Wildstyle"],
      tagText: "GAGE",
      colors: ["#FF3131", "#FFD400", "#A855F7"],
      variant: "wildstyle" as const,
      createdAt: daysAgo(75),
    },
    {
      id: "post-15",
      authorId: alleyShutter.id,
      postType: "PHOTOGRAPH",
      spotId: torOssingtonSpot.id,
      cityId: toronto.id,
      creditedArtistId: nyx.id,
      creditedArtistName: "NYX Burner",
      title: "Ossington Garage Neon Fade",
      description: "Captured right after Concrete Threadz sponsored the laneway garage shutter.",
      tags: ["Mural", "Burner"],
      tagText: "OSSINGTON",
      colors: ["#FF1E8E", "#00E5FF", "#A855F7"],
      variant: "photo" as const,
      createdAt: daysAgo(88),
    },
    {
      id: "post-16",
      authorId: fallsFrame.id,
      postType: "PHOTOGRAPH",
      spotId: niaLundySpot.id,
      cityId: niagara.id,
      creditedArtistId: vandal.id,
      creditedArtistName: "Vandal Chrome",
      title: "Lundy's Skatepark Bowl Throw",
      description: "Skaters rolling past Vandal's bright gold throw-up along the concrete quarter-pipe.",
      tags: ["Throw-Up", "Mural"],
      tagText: "SKATE BOWL",
      colors: ["#FFD400", "#22C55E", "#FF1E8E"],
      variant: "photo" as const,
      createdAt: daysAgo(110),
    },
  ];

  const createdPosts: Record<string, { id: string; authorId: string }> = {};
  for (const spec of postSpecs) {
    const imgPath = writeSeedSvg(
      `${spec.id}.svg`,
      makeGraffitiSvg({
        title: spec.title,
        tag: spec.tagText,
        city:
          spec.cityId === hamilton.id
            ? "Hamilton, ON"
            : spec.cityId === toronto.id
            ? "Toronto, ON"
            : "Niagara Falls, ON",
        c1: spec.colors[0],
        c2: spec.colors[1],
        c3: spec.colors[2],
        variant: spec.variant,
      })
    );
    const created = await prisma.post.create({
      data: {
        id: spec.id,
        authorId: spec.authorId,
        postType: spec.postType,
        spotId: spec.spotId,
        cityId: spec.cityId,
        creditedArtistId: spec.creditedArtistId ?? null,
        creditedArtistName: spec.creditedArtistName ?? null,
        title: spec.title,
        description: spec.description,
        styleTagsJson: JSON.stringify(spec.tags),
        imageUrl: imgPath,
        createdAt: spec.createdAt,
      },
    });
    createdPosts[spec.id] = { id: created.id, authorId: created.authorId };
  }

  // 6. Reviews (1-5 stars + detailed critiques) & ReviewLikes
  const reviewSpecs: Array<{
    postId: string;
    reviewerId: string;
    stars: number;
    body: string;
    createdAt: Date;
    likers: string[];
  }> = [
    {
      postId: "post-01",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Razor-sharp 3D bevels on the K and Z, clean keyline with zero overspray, and the gold crown pops off that brick.",
      createdAt: daysAgo(1, 3),
      likers: [kaze.id, lensSteel.id, canInspector.id, wallScout.id, streetJudge.id, nyx.id],
    },
    {
      postId: "post-01",
      reviewerId: canInspector.id,
      stars: 5,
      body: "The magenta-to-cyan transition inside the bars is super controlled. Easily one of the cleanest walls in Hamilton this month.",
      createdAt: daysAgo(1, 2),
      likers: [kaze.id, muralCritic.id, alleyShutter.id, fallsFrame.id],
    },
    {
      postId: "post-01",
      reviewerId: wallScout.id,
      stars: 5,
      body: "Walked past James North yesterday — looks even wilder in person than on screen.",
      createdAt: daysAgo(0, 18),
      likers: [muralCritic.id, streetJudge.id],
    },
    {
      postId: "post-01",
      reviewerId: lensSteel.id,
      stars: 5,
      body: "Best piece on the block right now. Great lighting contrast at dusk.",
      createdAt: daysAgo(0, 12),
      likers: [kaze.id],
    },
    {
      postId: "post-01",
      reviewerId: streetJudge.id,
      stars: 4,
      body: "Heavy letter weight and great flow, though the bottom-right arrow gets slightly tight near the drainpipe.",
      createdAt: daysAgo(0, 8),
      likers: [muralCritic.id, canInspector.id],
    },
    {
      postId: "post-02",
      reviewerId: canInspector.id,
      stars: 5,
      body: "The pulse-line extension tying both corners together makes Rush Lane feel cohesive. Stellar fade control.",
      createdAt: daysAgo(2, 1),
      likers: [nyx.id, muralCritic.id, alleyShutter.id, wallScout.id],
    },
    {
      postId: "post-02",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Crisp chrome highlights and punchy neon pink outline. Instant Rush Lane standout.",
      createdAt: daysAgo(1, 20),
      likers: [nyx.id, canInspector.id, concrete35.id],
    },
    {
      postId: "post-02",
      reviewerId: streetJudge.id,
      stars: 4,
      body: "Strong balance between readability and movement. Would love to see a character tucked in next pass.",
      createdAt: daysAgo(1, 10),
      likers: [nyx.id],
    },
    {
      postId: "post-03",
      reviewerId: muralCritic.id,
      stars: 4,
      body: "Classic heavy throw-up proportions with a killer drop shadow. Really brightens up Queen St.",
      createdAt: daysAgo(2, 15),
      likers: [vandal.id, fallsFrame.id, wallScout.id],
    },
    {
      postId: "post-03",
      reviewerId: wallScout.id,
      stars: 5,
      body: "Gold chrome on dark brick never misses. Super crisp fill!",
      createdAt: daysAgo(2, 8),
      likers: [vandal.id, muralCritic.id],
    },
    {
      postId: "post-04",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "The wet asphalt reflection doubles the piece without washing out the brick detail. Masterclass street photography.",
      createdAt: daysAgo(1, 5),
      likers: [lensSteel.id, kaze.id, canInspector.id, alleyShutter.id, wallScout.id],
    },
    {
      postId: "post-04",
      reviewerId: canInspector.id,
      stars: 5,
      body: "Perfect exposure on the neon highlights and proper credit to Kaze.",
      createdAt: daysAgo(0, 22),
      likers: [lensSteel.id, muralCritic.id, streetJudge.id],
    },
    {
      postId: "post-04",
      reviewerId: streetJudge.id,
      stars: 5,
      body: "This is the shot that makes people actually walk down James North to see it live.",
      createdAt: daysAgo(0, 14),
      likers: [lensSteel.id],
    },
    {
      postId: "post-05",
      reviewerId: canInspector.id,
      stars: 5,
      body: "That 16mm perspective pulls you right into the alley. Warm golden-hour glow balances the magenta paint.",
      createdAt: daysAgo(2, 10),
      likers: [alleyShutter.id, nyx.id, muralCritic.id],
    },
    {
      postId: "post-05",
      reviewerId: wallScout.id,
      stars: 4,
      body: "Great framing and sharp brick texture from corner to corner.",
      createdAt: daysAgo(1, 16),
      likers: [alleyShutter.id],
    },
    {
      postId: "post-06",
      reviewerId: muralCritic.id,
      stars: 4,
      body: "Nice discovery off Victoria Ave! Clean documentation with zero distortion.",
      createdAt: daysAgo(3, 18),
      likers: [fallsFrame.id, wallScout.id],
    },
    {
      postId: "post-07",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Bold vector silhouette that will translate cleanly onto both walls and screen-printed hoodies.",
      createdAt: daysAgo(8),
      likers: [kaze.id, canInspector.id, wallScout.id],
    },
    {
      postId: "post-07",
      reviewerId: canInspector.id,
      stars: 4,
      body: "Love the drip rhythm under the crown. Keep pushing the negative space on the left wing.",
      createdAt: daysAgo(7),
      likers: [kaze.id],
    },
    {
      postId: "post-08",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Wrapping a portrait cleanly around an oval concrete pillar is no joke. Cyan rim light is dialed in.",
      createdAt: daysAgo(10),
      likers: [solaris.id, canInspector.id, alleyShutter.id],
    },
    {
      postId: "post-08",
      reviewerId: wallScout.id,
      stars: 4,
      body: "Awesome landmark piece for Underpass Park!",
      createdAt: daysAgo(9),
      likers: [solaris.id],
    },
    {
      postId: "post-09",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Nyx brought pure heat to Barton Village. That crimson-to-gold gradient glows from half a block away.",
      createdAt: daysAgo(13),
      likers: [nyx.id, kaze.id, lensSteel.id, canInspector.id],
    },
    {
      postId: "post-09",
      reviewerId: streetJudge.id,
      stars: 5,
      body: "Huge energy for the Brickyard sponsor wall.",
      createdAt: daysAgo(12),
      likers: [nyx.id],
    },
    {
      postId: "post-10",
      reviewerId: canInspector.id,
      stars: 5,
      body: "Cinestill halation around the market lamps gives this shutter shot an unmistakable analog soul.",
      createdAt: daysAgo(14),
      likers: [concrete35.id, solaris.id, muralCritic.id],
    },
    {
      postId: "post-11",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Clean wide panoramic stitch of Cannon St without warping the lettering.",
      createdAt: daysAgo(17),
      likers: [lensSteel.id, kaze.id],
    },
    {
      postId: "post-12",
      reviewerId: canInspector.id,
      stars: 5,
      body: "Solid blockbusters that read effortlessly from across the river gorge.",
      createdAt: daysAgo(20),
      likers: [vandal.id, fallsFrame.id],
    },
    {
      postId: "post-13",
      reviewerId: wallScout.id,
      stars: 4,
      body: "Super fun sticker pack aesthetic and vibrant purple-cyan palette.",
      createdAt: daysAgo(50),
      likers: [solaris.id],
    },
    {
      postId: "post-14",
      reviewerId: muralCritic.id,
      stars: 5,
      body: "Still holding up months later — classic Kaze 905 bar structure and clean fades.",
      createdAt: daysAgo(70),
      likers: [kaze.id, lensSteel.id],
    },
    {
      postId: "post-15",
      reviewerId: canInspector.id,
      stars: 5,
      body: "Great angle showing how the garage mural frames the whole laneway.",
      createdAt: daysAgo(85),
      likers: [alleyShutter.id, nyx.id],
    },
    {
      postId: "post-16",
      reviewerId: wallScout.id,
      stars: 5,
      body: "Timing the skater mid-carve in front of Vandal's throw-up makes this frame come alive.",
      createdAt: daysAgo(105),
      likers: [fallsFrame.id, vandal.id, muralCritic.id],
    },
  ];

  for (const r of reviewSpecs) {
    const createdReview = await prisma.review.create({
      data: {
        postId: r.postId,
        reviewerId: r.reviewerId,
        stars: r.stars,
        body: r.body,
        likeCount: r.likers.length,
        createdAt: r.createdAt,
      },
    });
    for (const likerId of r.likers) {
      await prisma.reviewLike.create({
        data: {
          reviewId: createdReview.id,
          userId: likerId,
          createdAt: r.createdAt,
        },
      });
    }
  }

  // Recompute Post rating averages & counts
  const allPosts = await prisma.post.findMany({ include: { reviews: true } });
  for (const p of allPosts) {
    const count = p.reviews.length;
    const avg = count > 0 ? p.reviews.reduce((sum, rev) => sum + rev.stars, 0) / count : 0;
    await prisma.post.update({
      where: { id: p.id },
      data: {
        ratingCount: count,
        avgRating: Math.round(avg * 100) / 100,
      },
    });
  }

  // 7. Comments
  const c1 = await prisma.comment.create({
    data: {
      postId: "post-01",
      authorId: nyx.id,
      body: "Those magenta arrows cutting under the crown go crazy. Respect!",
      createdAt: daysAgo(1, 1),
    },
  });
  await prisma.comment.create({
    data: {
      postId: "post-01",
      authorId: kaze.id,
      parentId: c1.id,
      body: "Appreciate it Nyx! Pull through to Barton Brickyard next weekend.",
      createdAt: daysAgo(0, 20),
    },
  });
  await prisma.comment.create({
    data: {
      postId: "post-02",
      authorId: alleyShutter.id,
      body: "Walked down Rush Ln just to shoot this before the weekend foot traffic!",
      createdAt: daysAgo(1, 19),
    },
  });
  await prisma.comment.create({
    data: {
      postId: "post-04",
      authorId: kaze.id,
      body: "Devon snapped the cleanest photo of this wall yet. Thank you for the tag!",
      createdAt: daysAgo(1, 2),
    },
  });

  // Update Comment counts
  for (const p of allPosts) {
    const cCount = await prisma.comment.count({ where: { postId: p.id } });
    await prisma.post.update({ where: { id: p.id }, data: { commentCount: cCount } });
  }

  // 8. Follows
  const followPairs: Array<[string, string]> = [
    [muralCritic.id, kaze.id],
    [muralCritic.id, nyx.id],
    [muralCritic.id, lensSteel.id],
    [canInspector.id, nyx.id],
    [canInspector.id, alleyShutter.id],
    [lensSteel.id, kaze.id],
    [alleyShutter.id, nyx.id],
    [kaze.id, nyx.id],
    [nyx.id, kaze.id],
    [vandal.id, kaze.id],
    [fallsFrame.id, vandal.id],
  ];
  for (const [followerId, followingId] of followPairs) {
    await prisma.follow.create({ data: { followerId, followingId } });
  }

  // 9. Top 10 Contest Rewards
  await prisma.contestReward.createMany({
    data: [
      {
        sponsorId: ironCanSupply.id,
        title: "24-Can Montana Gold Pack + Cap Kit",
        description: "Awarded to Monthly Top 3 Graffiti Artists + 15% store credit for #4-#10.",
        category: "ARTIST",
        period: "MONTHLY",
        rankRange: "Top 10",
        cityId: hamilton.id,
      },
      {
        sponsorId: concreteThreadz.id,
        title: "Concrete Threadz Capsule Hoodie + $100 Voucher",
        description: "Weekly Top 10 Artists & Photographers enter the Concrete Threadz gear drop.",
        category: "ARTIST",
        period: "WEEKLY",
        rankRange: "Top 10",
      },
      {
        sponsorId: fallsPigment.id,
        title: "Archival Gallery Print + Strap Bundle",
        description: "Monthly Top 10 Photographers receive 16x24 archival prints of their highest-rated wall shot.",
        category: "PHOTOGRAPHER",
        period: "MONTHLY",
        rankRange: "Top 10",
      },
      {
        sponsorId: concreteThreadz.id,
        title: "Street Critic Merch Pack & VIP Event Pass",
        description: "Monthly Top 10 Reviewers ranked by review count + community Helpful Likes.",
        category: "REVIEWER",
        period: "MONTHLY",
        rankRange: "Top 10",
      },
      {
        sponsorId: ironCanSupply.id,
        title: "$500 Yearly Paint Grant + Custom Wall Commission",
        description: "Yearly #1 Artist & Top 10 Hall of Fame paint vouchers across all cities.",
        category: "ARTIST",
        period: "YEARLY",
        rankRange: "Top 10",
      },
      {
        sponsorId: fallsPigment.id,
        title: "Weekly Lens & Critique Gift Card ($50)",
        description: "Weekly #1 Photographer and Weekly #1 Reviewer receive $50 local shop credit.",
        category: "REVIEWER",
        period: "WEEKLY",
        rankRange: "Top 10",
      },
    ],
  });

  // 10. Artist Release Night Events
  const hamEvent = await prisma.releaseNightEvent.create({
    data: {
      cityId: hamilton.id,
      title: "Hamilton Release Night: Top 3 Live Wall Reveal",
      slug: "hamilton-december-release-night",
      monthKey: "2026-12",
      sponsorId: alleyBrewHouse.id,
      spotId: hamBartonSpot.id,
      eventDate: daysFromNow(14),
      venueName: "Barton Brickyard Studio & Courtyard",
      venueAddress: "330 Barton St E, Hamilton, ON",
      description:
        "Our Monthly Top 3 Wall Rank Graffiti Artists take over the Barton Brickyard sanctioned brick wall for a live painting showcase and reveal party. Come support the artists, meet photographers & reviewers, and enter live door prize raffles!",
      bannerUrl: "/brand/hero-neon-alley.png",
      doorPrizesJson: JSON.stringify([
        "2x Iron Can Supply 12-Can Starter Crates (raffle at 9:30 PM)",
        "Concrete Threadz Limited Edition Street Pulse Hoodie",
        "Signed Canvas Print by the Top 3 Artists",
      ]),
      giveawaysJson: JSON.stringify([
        "Free Street Pulse Sticker & Slap Packs for the first 100 guests",
        "Free Custom Screen-Printed Poster Pulls on site",
        "Complimentary Blackbook Sketch Cards & Paint Markers",
      ]),
      status: "UPCOMING",
    },
  });

  await prisma.releaseNightArtist.createMany({
    data: [
      { eventId: hamEvent.id, userId: kaze.id, rank: 1 },
      { eventId: hamEvent.id, userId: nyx.id, rank: 2 },
      { eventId: hamEvent.id, userId: vandal.id, rank: 3 },
    ],
  });

  const torEvent = await prisma.releaseNightEvent.create({
    data: {
      cityId: toronto.id,
      title: "Toronto Queen West Reveal Party & Cypher",
      slug: "toronto-queen-west-release-night",
      monthKey: "2026-12",
      sponsorId: concreteThreadz.id,
      spotId: torOssingtonSpot.id,
      eventDate: daysFromNow(21),
      venueName: "Concrete Threadz Flagship & Laneway Wall",
      venueAddress: "488 Queen St W, Toronto, ON",
      description:
        "Celebrating Toronto's Monthly Top 3 Artists with a fresh laneway shutter mural reveal, DJ set, live street photography gallery, and free community giveaways.",
      bannerUrl: "/brand/hero-urban-vibes.png",
      doorPrizesJson: JSON.stringify([
        "Concrete Threadz $150 Store Shopping Spree",
        "Fuji Instax Street Kit for Top RSVP Draw",
        "Iron Can Supply Metallic Paint Pack",
      ]),
      giveawaysJson: JSON.stringify([
        "Free Limited Tee for first 40 RSVPs at the door",
        "Free Enamel Crown Pins & Street Pulse Zines",
      ]),
      status: "UPCOMING",
    },
  });

  await prisma.releaseNightArtist.createMany({
    data: [
      { eventId: torEvent.id, userId: nyx.id, rank: 1 },
      { eventId: torEvent.id, userId: kaze.id, rank: 2 },
      { eventId: torEvent.id, userId: solaris.id, rank: 3 },
    ],
  });

  await prisma.eventRsvp.createMany({
    data: [
      { eventId: hamEvent.id, userId: muralCritic.id, ticketCode: "SP-HAM-1042" },
      { eventId: hamEvent.id, userId: lensSteel.id, ticketCode: "SP-HAM-1089" },
      { eventId: hamEvent.id, userId: canInspector.id, ticketCode: "SP-HAM-1124" },
      { eventId: torEvent.id, userId: alleyShutter.id, ticketCode: "SP-TOR-2015" },
    ],
  });

  console.log("Seed complete!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
