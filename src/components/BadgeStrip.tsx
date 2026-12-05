import { Award } from "lucide-react";

export interface BadgeItem {
  badgeKey: string;
  label: string;
  tone: string;
}

const TONE_CLASS: Record<string, string> = {
  gold: "border-[#FFE600]/45 bg-[#FFE600]/15 text-[#FFE600]",
  pink: "border-[#FF008C]/45 bg-[#FF008C]/15 text-[#FF6BB5]",
  cyan: "border-[#00E5FF]/45 bg-[#00E5FF]/15 text-[#4DF0FF]",
  purple: "border-[#942BFF]/45 bg-[#942BFF]/15 text-[#D8B4FE]",
};

export function BadgeStrip({
  badges,
  compact = false,
}: {
  badges: BadgeItem[];
  compact?: boolean;
}) {
  if (!badges || badges.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {badges.map((badge) => (
        <span
          key={badge.badgeKey}
          className={`inline-flex items-center gap-1 rounded-full border font-street font-bold uppercase tracking-wider ${
            TONE_CLASS[badge.tone] ?? TONE_CLASS.gold
          } ${compact ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-0.5 text-[10px]"}`}
        >
          <Award className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
          {badge.label}
        </span>
      ))}
    </div>
  );
}
