"use client";

import { Check } from "lucide-react";

const OFFICIAL_AVATARS = Array.from({ length: 8 }, (_, idx) => ({
  id: idx + 1,
  url: `/brand/avatars/avatar-0${idx + 1}.webp`,
  label: `Street Pulse Avatar ${idx + 1}`,
}));

export function AvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Choose Official Street Pulse Avatar
        </label>
        <span className="text-[11px] text-[#FFE600]">8 Crew Portraits</span>
      </div>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {OFFICIAL_AVATARS.map((av) => {
          const selected = value === av.url;
          return (
            <button
              key={av.id}
              type="button"
              onClick={() => onChange(av.url)}
              className={`group relative overflow-hidden rounded-full border-2 p-0.5 transition ${
                selected
                  ? "border-[#FF008C] shadow-[0_0_16px_rgba(255,0,140,0.65)] scale-105"
                  : "border-[#2B2B38] hover:border-[#FFE600]"
              }`}
              title={av.label}
            >
              <img
                src={av.url}
                alt={av.label}
                className="aspect-square w-full rounded-full object-cover"
              />
              {selected && (
                <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF008C] text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
