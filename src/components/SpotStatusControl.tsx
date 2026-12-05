"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUSES = ["ACTIVE", "BUFFED", "ARCHIVED"] as const;

export function SpotStatusControl({
  spotId,
  currentStatus,
}: {
  spotId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  async function handleChange(nextStatus: (typeof STATUSES)[number]) {
    setSaving(true);
    try {
      const res = await fetch(`/api/spots/${spotId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setStatus(nextStatus);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#FFE600]/35 bg-[#12121B] px-3 py-2 text-xs">
      <span className="font-street text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
        Curator Wall Status:
      </span>
      {STATUSES.map((st) => (
        <button
          key={st}
          type="button"
          disabled={saving}
          onClick={() => handleChange(st)}
          className={`rounded-lg px-2.5 py-1 font-bold transition ${
            status === st
              ? st === "ACTIVE"
                ? "bg-[#22C55E] text-[#0D0D10]"
                : st === "BUFFED"
                ? "bg-[#FF303F] text-white"
                : "bg-zinc-500 text-white"
              : "border border-[#2B2B38] bg-[#0D0D14] text-zinc-400 hover:text-white"
          }`}
        >
          {st}
        </button>
      ))}
    </div>
  );
}
