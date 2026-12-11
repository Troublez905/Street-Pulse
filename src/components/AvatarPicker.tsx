"use client";

import { Check, UploadCloud } from "lucide-react";
import { useState } from "react";
import { StreetAvatar } from "@/components/StreetAvatar";

const ROLE_AVATAR_LABELS: Record<number, string> = {
  9: "Wildstyle Writer (Artist)",
  10: "Muralist Queen (Artist)",
  11: "Stencil Tactician (Artist)",
  12: "Night Lens Hunter (Photographer)",
  13: "Analog 35mm Shooter (Photographer)",
  14: "Culture Critic (Reviewer)",
  15: "Street Taste-Maker (Reviewer)",
};

const OFFICIAL_AVATARS = Array.from({ length: 15 }, (_, idx) => {
  const num = idx + 1;
  const padded = String(num).padStart(2, "0");
  return {
    id: num,
    url: `/brand/avatars/avatar-${padded}.webp`,
    label: ROLE_AVATAR_LABELS[num] || `Street Pulse Avatar ${num}`,
  };
});

export function AvatarPicker({
  value,
  onChange,
  onUploaded,
}: {
  value: string;
  onChange: (url: string) => void;
  onUploaded?: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const form = new FormData();
      form.append("avatar", file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to upload avatar.");
        return;
      }
      onChange(data.avatarUrl);
      setStatusMsg("Custom avatar uploaded!");
      onUploaded?.();
    } catch {
      setErrorMsg("Unexpected error uploading avatar.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#2B2B38] bg-[#12121A] p-4">
      {/* Current Avatar Preview + Custom Upload */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <StreetAvatar
            src={value || "/brand/avatars/avatar-01.webp"}
            alt="Current Avatar Preview"
            role="ARTIST"
            size="lg"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-white">
              Profile Avatar
            </p>
            <p className="text-[11px] text-zinc-400">
              Upload your own photo (JPG, PNG, WebP, max 5 MB) or pick a crew portrait below.
            </p>
            {statusMsg && <p className="mt-1 text-xs font-bold text-[#00E5FF]">{statusMsg}</p>}
            {errorMsg && <p className="mt-1 text-xs font-bold text-[#ff7b7b]">{errorMsg}</p>}
          </div>
        </div>

        <label className="pulse-btn-pink inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide">
          <UploadCloud className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload Your Own Photo"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {/* 15 Preset Street Pulse Avatars */}
      <div className="space-y-2 border-t border-[#262634] pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Or Choose a Street Pulse Crew Avatar
          </span>
          <span className="text-[11px] text-[#FFE600]">15 Crew Portraits</span>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {OFFICIAL_AVATARS.map((av) => {
            const selected = value === av.url;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStatusMsg(null);
                  onChange(av.url);
                }}
                className={`group relative overflow-hidden rounded-full border-2 p-0.5 transition ${
                  selected
                    ? "scale-105 border-[#FF008C] shadow-[0_0_16px_rgba(255,0,140,0.65)]"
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
    </div>
  );
}
