export const USER_ROLES = ["ARTIST", "PHOTOGRAPHER", "REVIEWER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ONBOARDING_ROLES = ["ARTIST", "PHOTOGRAPHER", "REVIEWER"] as const;
export type OnboardingRole = (typeof ONBOARDING_ROLES)[number];

export const POST_TYPES = ["ARTIST_PIECE", "ARTIST_GRAPHIC", "PHOTOGRAPH"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const WALL_TYPES = [
  "LEGAL_WALL",
  "COMMISSIONED",
  "STREET_SIGHTING",
  "SPONSOR_WALL",
] as const;
export type WallType = (typeof WALL_TYPES)[number];

export const LOCATION_PRECISIONS = ["EXACT", "INTERSECTION"] as const;
export type LocationPrecision = (typeof LOCATION_PRECISIONS)[number];

export const LEADERBOARD_CATEGORIES = ["ARTIST", "PHOTOGRAPHER", "REVIEWER"] as const;
export type LeaderboardCategory = (typeof LEADERBOARD_CATEGORIES)[number];

export const LEADERBOARD_PERIODS = ["WEEKLY", "MONTHLY", "YEARLY"] as const;
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];

export const SPONSOR_CATEGORIES = [
  "ART_SUPPLIES",
  "CLOTHING",
  "VENUE",
  "LOCAL_BUSINESS",
] as const;
export type SponsorCategory = (typeof SPONSOR_CATEGORIES)[number];

export const SPONSOR_TIERS = ["COMMUNITY", "FEATURED", "PREMIER"] as const;
export type SponsorTier = (typeof SPONSOR_TIERS)[number];

export const GRAFFITI_STYLES = [
  "Mural",
  "Wildstyle",
  "Throw-Up",
  "Burner",
  "Stencil",
  "Character",
  "Calligraffiti",
  "Wheatpaste",
  "Digital Graphic",
] as const;

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; badgeClass: string; accent: string }
> = {
  ARTIST: {
    label: "Graffiti Artist",
    shortLabel: "Artist",
    badgeClass: "bg-[#FF1E8E]/20 text-[#FF6BB5] border-[#FF1E8E]/50",
    accent: "#FF1E8E",
  },
  PHOTOGRAPHER: {
    label: "Street Photographer",
    shortLabel: "Photographer",
    badgeClass: "bg-[#00E5FF]/15 text-[#4DF0FF] border-[#00E5FF]/50",
    accent: "#00E5FF",
  },
  REVIEWER: {
    label: "Street Reviewer",
    shortLabel: "Reviewer",
    badgeClass: "bg-[#A855F7]/20 text-[#D8B4FE] border-[#A855F7]/50",
    accent: "#A855F7",
  },
  ADMIN: {
    label: "City Curator",
    shortLabel: "Admin",
    badgeClass: "bg-[#FFD400]/20 text-[#FFD400] border-[#FFD400]/50",
    accent: "#FFD400",
  },
};

export const POST_TYPE_META: Record<PostType, { label: string; badgeClass: string }> = {
  ARTIST_PIECE: {
    label: "Wall Piece",
    badgeClass: "bg-[#FF1E8E]/20 text-[#FF6BB5] border-[#FF1E8E]/40",
  },
  ARTIST_GRAPHIC: {
    label: "Artist Graphic",
    badgeClass: "bg-[#FFD400]/15 text-[#FFD400] border-[#FFD400]/40",
  },
  PHOTOGRAPH: {
    label: "Street Photo",
    badgeClass: "bg-[#00E5FF]/15 text-[#4DF0FF] border-[#00E5FF]/40",
  },
};

export const WALL_TYPE_META: Record<WallType, { label: string; color: string }> = {
  LEGAL_WALL: { label: "Legal Wall", color: "#22C55E" },
  COMMISSIONED: { label: "Commissioned Mural", color: "#FFD400" },
  STREET_SIGHTING: { label: "Street Sighting", color: "#00E5FF" },
  SPONSOR_WALL: { label: "Sponsor Wall", color: "#FF1E8E" },
};

export const SPONSOR_CATEGORY_LABELS: Record<SponsorCategory, string> = {
  ART_SUPPLIES: "Art & Spray Supplies",
  CLOTHING: "Streetwear & Clothing",
  VENUE: "Venue & Gallery",
  LOCAL_BUSINESS: "Local Business",
};

export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function serializeJsonArray(items: string[]): string {
  return JSON.stringify(items.map((s) => s.trim()).filter(Boolean));
}
