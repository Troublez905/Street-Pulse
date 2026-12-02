import Link from "next/link";
import type { ReactNode } from "react";

type AccentTone = "pink" | "gold" | "cyan" | "purple";

const TONE_MAP: Record<
  AccentTone,
  { border: string; badge: string; underline: string; text: string }
> = {
  pink: {
    border: "border-[#FF008C]/45",
    badge: "border-[#FF008C]/50 bg-[#FF008C]/15 text-[#FF6BB5]",
    underline: "bg-gradient-to-r from-[#FF008C] via-[#FFE600] to-transparent",
    text: "text-[#FF6BB5]",
  },
  gold: {
    border: "border-[#FFE600]/45",
    badge: "border-[#FFE600]/50 bg-[#FFE600]/15 text-[#FFE600]",
    underline: "bg-gradient-to-r from-[#FFE600] via-[#FF008C] to-transparent",
    text: "text-[#FFE600]",
  },
  cyan: {
    border: "border-[#00E5FF]/45",
    badge: "border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#4DF0FF]",
    underline: "bg-gradient-to-r from-[#00E5FF] via-[#942BFF] to-transparent",
    text: "text-[#4DF0FF]",
  },
  purple: {
    border: "border-[#942BFF]/45",
    badge: "border-[#942BFF]/50 bg-[#942BFF]/15 text-[#D8B4FE]",
    underline: "bg-gradient-to-r from-[#942BFF] via-[#FF008C] to-transparent",
    text: "text-[#D8B4FE]",
  },
};

export function SectionBanner({
  title,
  subtitle,
  tone = "pink",
  actionHref,
  actionLabel,
}: {
  title: string;
  subtitle?: string;
  tone?: AccentTone;
  actionHref?: string;
  actionLabel?: string;
}) {
  const t = TONE_MAP[tone];
  return (
    <div
      className={`spray-header-box flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 sm:px-5 ${t.border}`}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          {/* Custom Hand-Drawn Crown + Pulse EKG Accent */}
          <svg
            width="24"
            height="18"
            viewBox="0 0 28 22"
            fill="none"
            className="shrink-0 -rotate-6"
            aria-hidden="true"
          >
            <path
              d="M3 18L2 6L9 11L14 3L19 11L26 6L25 18H3Z"
              stroke="#FFE600"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          <h2 className="font-graffiti text-base text-white sm:text-lg">{title}</h2>
          <svg
            width="42"
            height="14"
            viewBox="0 0 42 14"
            fill="none"
            className="hidden sm:block"
            aria-hidden="true"
          >
            <path
              d="M1 7H10L14 2L19 12L24 4L28 9L31 7H41"
              stroke="#FF008C"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className={`h-[2px] w-32 rounded-full ${t.underline}`} />
        {subtitle && <p className="text-xs text-zinc-300">{subtitle}</p>}
      </div>

      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className={`font-street rounded-lg border border-[#2B2B38] bg-[#0D0D10]/90 px-3 py-1.5 text-xs font-bold uppercase hover:border-[#FFE600] ${t.text}`}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function PageHeroBanner({
  kicker,
  title,
  description,
  imageSrc,
  imageAlt,
  tone = "pink",
  imageClassName = "object-cover object-right opacity-50",
  rightSlot,
}: {
  kicker: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  tone?: AccentTone;
  imageClassName?: string;
  rightSlot?: ReactNode;
}) {
  const t = TONE_MAP[tone];
  return (
    <section
      className={`relative min-h-[176px] overflow-hidden rounded-2xl border bg-[#14141A] sm:min-h-[208px] ${t.border}`}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        className={`absolute inset-0 h-full w-full ${imageClassName}`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/95 via-[#0D0D10]/82 to-transparent" />

      {/* Decorative Spray Drip Accent Along Top Edge */}
      <svg
        className="pointer-events-none absolute left-0 top-0 h-5 w-64 opacity-80"
        viewBox="0 0 260 20"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 0H260V3C232 3 228 12 224 12C220 12 218 4 195 4C172 4 170 17 165 17C160 17 158 5 128 5C98 5 94 14 90 14C86 14 84 3 44 3C26 3 20 11 15 11C10 11 8 3 0 3V0Z"
          fill="#FF008C"
        />
      </svg>

      <div className="relative flex h-full flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-2xl">
          <span
            className={`font-street inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${t.badge}`}
          >
            {kicker}
          </span>
          <h1 className="mt-2 font-graffiti text-2xl text-white sm:text-4xl">{title}</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">{description}</p>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </section>
  );
}
