import { Crown } from "lucide-react";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<AvatarSize, { wrap: string; img: string; badge: string }> = {
  xs: { wrap: "h-7 w-7", img: "h-full w-full", badge: "h-3.5 w-3.5 text-[8px]" },
  sm: { wrap: "h-9 w-9", img: "h-full w-full", badge: "h-4 w-4 text-[9px]" },
  md: { wrap: "h-12 w-12", img: "h-full w-full", badge: "h-5 w-5 text-[10px]" },
  lg: { wrap: "h-16 w-16", img: "h-full w-full", badge: "h-6 w-6 text-[11px]" },
  xl: { wrap: "h-20 w-20", img: "h-full w-full", badge: "h-7 w-7 text-xs" },
};

function getRoleRingStyle(role?: string) {
  switch (role) {
    case "ARTIST":
      return {
        gradient: "from-[#FF008C] via-[#FFE600] to-[#FF303F]",
        glow: "shadow-[0_0_16px_rgba(255,0,140,0.55)]",
      };
    case "PHOTOGRAPHER":
      return {
        gradient: "from-[#00E5FF] via-[#942BFF] to-[#00E5FF]",
        glow: "shadow-[0_0_16px_rgba(0,229,255,0.45)]",
      };
    case "ADMIN":
      return {
        gradient: "from-[#FFE600] via-[#FF008C] to-[#FFE600]",
        glow: "shadow-[0_0_18px_rgba(255,230,0,0.55)]",
      };
    default:
      return {
        gradient: "from-[#942BFF] via-[#FF008C] to-[#942BFF]",
        glow: "shadow-[0_0_14px_rgba(148,43,255,0.45)]",
      };
  }
}

export function StreetAvatar({
  src,
  alt,
  role,
  size = "md",
  rank,
  showCrown = false,
}: {
  src: string;
  alt: string;
  role?: string;
  size?: AvatarSize;
  rank?: number;
  showCrown?: boolean;
}) {
  const s = SIZE_CLASSES[size];
  const ring = getRoleRingStyle(role);

  return (
    <div className={`relative inline-flex shrink-0 ${s.wrap}`}>
      {/* Spray-glow gradient frame */}
      <div
        className={`h-full w-full rounded-full bg-gradient-to-tr p-[2px] ${ring.gradient} ${ring.glow}`}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-[#0D0D10] p-[1.5px]">
          <img
            src={src || "/brand/avatars/avatar-01.webp"}
            alt={alt}
            className={`${s.img} rounded-full object-cover`}
          />
        </div>
      </div>

      {/* Optional Crown Icon for #1 / Featured Artists */}
      {showCrown && (
        <span className="absolute -right-1 -top-1.5 flex h-5 w-5 rotate-12 items-center justify-center rounded-full border border-[#0D0D10] bg-[#FFE600] text-[#0D0D10] shadow">
          <Crown className="h-3 w-3" />
        </span>
      )}

      {/* Optional Rank Badge (#1, #2, #3) */}
      {typeof rank === "number" && (
        <span
          className={`font-street absolute -bottom-1 -right-1 flex items-center justify-center rounded-full border-2 border-[#0D0D10] font-extrabold ${s.badge} ${
            rank === 1
              ? "bg-[#FFE600] text-[#0D0D10]"
              : rank === 2
              ? "bg-zinc-200 text-[#0D0D10]"
              : "bg-[#FF008C] text-white"
          }`}
        >
          #{rank}
        </span>
      )}
    </div>
  );
}
