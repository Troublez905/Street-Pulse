"use client";

import { CheckCircle2, Store } from "lucide-react";
import { useState } from "react";
import { SPONSOR_CATEGORIES, SPONSOR_CATEGORY_LABELS, SPONSOR_TIERS } from "@/lib/constants";

interface CityOption {
  id: string;
  name: string;
}

export function SponsorApplyForm({ cities }: { cities: CityOption[] }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("ART_SUPPLIES");
  const [cityId, setCityId] = useState(cities[0]?.id || "");
  const [tier, setTier] = useState("FEATURED");
  const [address, setAddress] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/sponsors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          cityId,
          tier,
          address,
          websiteUrl,
          contactEmail,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit inquiry");
        return;
      }
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="neon-card rounded-2xl border-[#22C55E]/50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#22C55E]" />
        <h3 className="mt-3 text-lg font-extrabold text-white">Sponsor Inquiry Received!</h3>
        <p className="mt-1 text-sm text-zinc-300">
          Your store profile is queued for Street Pulse curator approval. Once activated, your
          business appears on the Sponsor Directory, Map, and Top 10 Contest Rewards.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="neon-card space-y-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Store className="h-5 w-5 text-[#FFD400]" />
        <h2 className="text-lg font-extrabold text-white">Become a Street Pulse Sponsor</h2>
      </div>
      <p className="text-xs text-zinc-400">
        Art supply shops, streetwear &amp; clothing stores, and local businesses can advertise on
        Street Pulse, sponsor Top 10 Leaderboard prizes, or host a monthly Artist Release Night wall.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Store / Business Name"
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        />
        <input
          type="email"
          required
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="Contact Email"
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        >
          {SPONSOR_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {SPONSOR_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
        <select
          value={cityId}
          onChange={(e) => setCityId(e.target.value)}
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        >
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Store Address (for map pin)"
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        />
        <select
          value={tier}
          onChange={(e) => setTier(e.target.value)}
          className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
        >
          {SPONSOR_TIERS.map((t) => (
            <option key={t} value={t}>
              {t} Tier
            </option>
          ))}
        </select>
      </div>

      <input
        type="text"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        placeholder="Website or Instagram URL"
        className="w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
      />

      <textarea
        rows={3}
        required
        minLength={10}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe your store, Top 10 contest prize ideas (cans, apparel, gift cards), or if you have a wall for Release Nights..."
        className="w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white"
      />

      {error && <p className="text-xs text-[#ff7b7b]">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl bg-[#FFD400] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#08080F] hover:bg-[#ffe44d] disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Sponsor Application"}
      </button>
    </form>
  );
}
