"use client";

import { CheckCircle2, Ticket } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function EventRsvpButton({
  slug,
  initialTicketCode,
  initialCount,
}: {
  slug: string;
  initialTicketCode: string | null;
  initialCount: number;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [ticketCode, setTicketCode] = useState(initialTicketCode);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggleRsvp() {
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${slug}/rsvp`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setTicketCode(data.ticketCode);
        setCount(data.rsvpCount);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={loading}
        onClick={toggleRsvp}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold uppercase tracking-wider transition ${
          ticketCode
            ? "border border-[#22C55E] bg-[#22C55E]/20 text-[#86EFAC]"
            : "bg-[#FF1E8E] text-white shadow-[0_0_20px_rgba(255,30,142,0.45)] hover:bg-[#ff3ca0]"
        }`}
      >
        {ticketCode ? (
          <>
            <CheckCircle2 className="h-5 w-5" />
            You&apos;re In! ({count} Attending)
          </>
        ) : (
          <>
            <Ticket className="h-5 w-5" />
            RSVP for Door Prizes ({count} Going)
          </>
        )}
      </button>

      {ticketCode && (
        <div className="rounded-xl border border-[#FFD400]/40 bg-[#FFD400]/10 p-3 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#FFD400]">
            Your Door Prize Raffle Pass
          </p>
          <p className="mt-1 font-graffiti text-lg text-white">{ticketCode}</p>
        </div>
      )}
    </div>
  );
}
