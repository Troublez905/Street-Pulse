"use client";

import { Star } from "lucide-react";

export function StarRatingDisplay({
  rating,
  count,
  size = "sm",
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
}) {
  const starSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = rating >= value - 0.35;
          return (
            <Star
              key={value}
              className={`${starSize} ${
                filled
                  ? "fill-[#FFD400] text-[#FFD400]"
                  : "fill-transparent text-zinc-600"
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-bold text-[#FFD400]">
        {rating > 0 ? rating.toFixed(1) : "New"}
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-zinc-400">({count})</span>
      )}
    </div>
  );
}

export function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (stars: number) => void;
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rate 1 to 5 stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className="rounded p-1 transition hover:scale-110"
        >
          <Star
            className={`h-6 w-6 ${
              star <= value
                ? "fill-[#FFD400] text-[#FFD400]"
                : "fill-transparent text-zinc-600 hover:text-zinc-400"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
