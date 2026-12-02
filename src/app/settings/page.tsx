"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AvatarPicker } from "@/components/AvatarPicker";
import { ONBOARDING_ROLES, type OnboardingRole } from "@/lib/constants";

interface CityOption {
  id: string;
  name: string;
}

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [cities, setCities] = useState<CityOption[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("/brand/avatars/avatar-01.webp");
  const [role, setRole] = useState<OnboardingRole>("REVIEWER");
  const [homeCityId, setHomeCityId] = useState("");
  const [crewName, setCrewName] = useState("");
  const [cameraGear, setCameraGear] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((d) => setCities(d.cities || []));

    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setDisplayName(d.user.displayName || "");
          setBio(d.user.bio || "");
          setAvatarUrl(d.user.avatarUrl || "/brand/avatars/avatar-01.webp");
          setHomeCityId(d.user.homeCityId || "");
          setCrewName(d.user.crewName || "");
          setCameraGear(d.user.cameraGear || "");
          if (ONBOARDING_ROLES.includes(d.user.role)) {
            setRole(d.user.role);
          }
        }
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        bio,
        avatarUrl,
        role,
        homeCityId: homeCityId || null,
        crewName: crewName || null,
        cameraGear: cameraGear || null,
        onboarded: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      await update();
      setSavedMsg("Profile updated!");
      router.refresh();
    } else {
      setSavedMsg(data.error || "Update failed");
    }
  }

  if (!session?.user) {
    return (
      <div className="neon-card mx-auto max-w-lg rounded-2xl p-8 text-center text-sm text-zinc-300">
        Sign in to edit your Street Pulse profile settings.
      </div>
    );
  }

  return (
    <form
      onSubmit={save}
      className="pulse-card-pink mx-auto max-w-2xl space-y-5 rounded-2xl p-6 sm:p-8"
    >
      <h1 className="font-graffiti text-2xl text-white">Profile &amp; Account Settings</h1>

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
            <option value="">-- Select City --</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {session.user.role !== "ADMIN" && (
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Account Type</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as OnboardingRole)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          >
            <option value="ARTIST">Graffiti Artist</option>
            <option value="PHOTOGRAPHER">Street Photographer</option>
            <option value="REVIEWER">Street Reviewer</option>
          </select>
        </div>
      )}

      <div>
        <label className="text-xs font-bold uppercase text-zinc-400">Custom Avatar URL</label>
        <input
          type="text"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Crew Name</label>
          <input
            type="text"
            value={crewName}
            onChange={(e) => setCrewName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase text-zinc-400">Camera Gear</label>
          <input
            type="text"
            value={cameraGear}
            onChange={(e) => setCameraGear(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold uppercase text-zinc-400">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white"
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="submit"
          className="pulse-btn-pink rounded-xl px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider"
        >
          Save Changes
        </button>
        {savedMsg && <span className="text-xs font-bold text-[#00E5FF]">{savedMsg}</span>}
      </div>
    </form>
  );
}
