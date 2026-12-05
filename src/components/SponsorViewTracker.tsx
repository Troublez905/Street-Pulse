"use client";

import { useEffect, useRef } from "react";

export function SponsorViewTracker({ sponsorIds }: { sponsorIds: string[] }) {
  const trackedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const uniqueIds = sponsorIds.filter((id) => id && !trackedRef.current.has(id));
    if (uniqueIds.length === 0) return;

    for (const id of uniqueIds) {
      trackedRef.current.add(id);
      void fetch("/api/sponsors/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sponsorId: id, event: "VIEW" }),
        keepalive: true,
      }).catch(() => undefined);
    }
  }, [sponsorIds]);

  return null;
}
