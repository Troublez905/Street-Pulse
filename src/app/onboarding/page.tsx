"use client";

import { Camera, Crown, MessageSquareHeart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvatarPicker } from "@/components/AvatarPicker";
import { GRAFFITI_STYLES, type OnboardingRole } from "@/lib/constants";

interface CityOption {
  id: string;
  name: string;
}

export default function OnboardingPage() {
  const { data: session, update } = useSession();
  const router = useRouter();

  const [cities, setCities] = useState<CityOption[]>([]);
  const [role, setRole] = useState<OnboardingRole>("ARTIST");
  const [handle, setHandle] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("/brand/avatars/avatar-01.webp");
  const [homeCityId, setHomeCityId] = useState("");
  const [bio, setBio] = useState("");
  const [crewName, setCrewName] = useState("");
  const [cameraGear, setCameraGear] = useState("");
  const [styleTags, setStyleTags] = useState<string[]>(["Mural"]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((d) => {
        setCities(d.cities || []);
        if (d.cities?.[0]?.id) setHomeCityId((prev) => prev || d.cities[0].id);
      });
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setHandle(d.user.handle || "");
          setDisplayName(d.user.displayName || "");
          setBio(d.user.bio || "");
          if (d.user.avatarUrl && d.user.avatarUrl !== "/seed/avatar-default.svg") {
            setAvatarUrl(d.user.avatarUrl);
          }
          if (d.user.homeCityId) setHomeCityId(d.user.homeCityId);
          if (
            d.user.role === "ARTIST" ||
            d.user.role === "PHOTOGRAPHER" ||
            d.user.role === "REVIEWER"
          ) {
            setRole(d.user.role);
          }
        }
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle,
          displayName,
          avatarUrl,
          role,
          homeCityId,
          bio,
          crewName: role === "ARTIST" ? crewName : null,
          cameraGear: role === "PHOTOGRAPHER" ? cameraGear : null,
          styleTags,
          onboarded: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete onboarding");
        return;
      }
      await update();
      router.push(`/u/${data.user.handle}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="neon-card mx-auto max-w-lg rounded-2xl p-8 text-center">
        <p className="text-sm text-zinc-300">Please sign in first to set up your profile.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="pulse-card-pink mx-auto max-w-3xl space-y-6 rounded-2xl p-6 sm:p-8"
    >
      <div>
        <h1 className="font-graffiti text-2xl text-white">Choose Your Street Pulse Role</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Pick your account type, avatar, and city so your profile and WallRanks board match how
          you contribute.
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            key: "ARTIST" as const,
            title: "Graffiti Artist",
            icon: Crown,
            color: "border-[#FF008C] bg-[#FF008C]/15",
            desc: "Artwork & graphics portfolio, mapped pieces, and Monthly Top 3 Release Night eligibility.",
          },
          {
            key: "PHOTOGRAPHER" as const,
            title: "Photographer",
            icon: Camera,
            color: "border-[#00E5FF] bg-[#00E5FF]/15",
            desc: "Street captures gallery, gear, spotted wall maps, and artist credits.",
          },
          {
            key: "REVIEWER" as const,
            title: "Reviewer",
            icon: MessageSquareHeart,
            color: "border-[#942BFF] bg-[#942BFF]/15",
            desc: "Rate pieces 1–5★, write critiques, earn bonus points from Likes, and climb WallRanks.",
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = role === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setRole(item.key)}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? item.color
                  : "border-[#2B2B38] bg-[#121219] hover:border-zinc-500"
              }`}
            >
              <Icon className="h-6 w-6 text-white" />
              <p className="mt-2 text-sm font-extrabold text-white">{item.title}</p>
              <p className="mt-1 text-xs text-zinc-300">{item.desc}</p>
            </button>
          );
        })}
      </div>

      <AvatarPicker
        value={avatarUrl}
        onChange={setAvatarUrl}
        onUploaded={() => {
          void update();
          router.refresh();
        }}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Handle (@tag)</label>
          <input
            type="text"
            required
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Display Name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Home City</label>
          <select
            value={homeCityId}
            onChange={(e) => setHomeCityId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          >
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {role === "ARTIST" && (
          <div>
            <label className="text-xs font-bold uppercase text-zinc-400">Crew Name (optional)</label>
            <input
              type="text"
              value={crewName}
              onChange={(e) => setCrewName(e.target.value)}
              placeholder="e.g. Steel Crown Crew"
              className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        )}

        {role === "PHOTOGRAPHER" && (
          <div>
            <label className="text-xs font-bold uppercase text-zinc-400">Camera / Lens Gear</label>
            <input
              type="text"
              value={cameraGear}
              onChange={(e) => setCameraGear(e.target.value)}
              placeholder="e.g. Sony A7IV + 24mm"
              className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        )}
      </div>

      <div>
        <label className="text-xs font-bold uppercase text-zinc-400">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell the scene about your style, city, or favorite spots..."
          className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div>
        <label className="text-xs font-bold uppercase text-zinc-400">Favorite Styles</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {GRAFFITI_STYLES.map((tag) => {
            const active = styleTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setStyleTags((prev) =>
                    prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
                  )
                }
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  active ? "bg-[#FF008C] text-white" : "bg-[#171722] text-zinc-300"
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="text-xs text-[#ff7b7b]">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-[#FFE600] py-3 text-sm font-extrabold uppercase tracking-wider text-[#0D0D10] hover:bg-[#fff05a] disabled:opacity-50"
      >
        {saving ? "Saving Profile..." : "Save & Open My Profile"}
      </button>
    </form>
  );
}
