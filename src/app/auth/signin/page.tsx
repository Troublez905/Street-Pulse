"use client";

import { Camera, Crown, LogIn, MessageSquareHeart, Shield } from "lucide-react";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { RolePill } from "@/components/SiteHeader";

interface DemoUser {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  role: string;
  avatarUrl: string;
  homeCity?: { name: string } | null;
}

export default function SignInPage() {
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [demoUsers, setDemoUsers] = useState<DemoUser[]>([]);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((data) => {
        setGoogleEnabled(Boolean(data.googleEnabled));
        setDemoEnabled(Boolean(data.demoEnabled));
        setDemoUsers(data.demoUsers || []);
      })
      .catch(() => {});
  }, []);

  async function handleDemoLogin(email: string) {
    setLoadingEmail(email);
    await signIn("demo", { email, callbackUrl: "/" });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="pulse-card-pink overflow-hidden rounded-2xl">
        <img
          src="/brand/ui/promo-movement-hero.webp"
          alt="Join the Street Art Movement"
          className="h-52 w-full object-cover sm:h-64"
        />

        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="font-graffiti text-xs uppercase tracking-widest text-[#FFE600]">
                Where the Streets Come Alive.
              </span>
              <h1 className="mt-1 font-graffiti text-2xl text-white">Sign In to Street Pulse</h1>
              <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-zinc-300">
                Sign in with your Google account, pick one of our 8 official Street Pulse avatars,
                write your bio, and choose your profile type:{" "}
                <strong className="text-[#FF6BB5]">Graffiti Artist</strong>,{" "}
                <strong className="text-[#4DF0FF]">Photographer</strong>, or{" "}
                <strong className="text-[#D8B4FE]">Reviewer</strong>.
              </p>
            </div>

            {googleEnabled ? (
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/onboarding" })}
                className="pulse-btn-pink inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold uppercase"
              >
                <LogIn className="h-4 w-4" />
                Continue with Google
              </button>
            ) : (
              <div className="rounded-xl border border-[#FFE600]/40 bg-[#FFE600]/10 p-3.5 text-xs text-[#FFE600]">
                Google OAuth activates automatically once <code>GOOGLE_CLIENT_ID</code> and{" "}
                <code>GOOGLE_CLIENT_SECRET</code> are set.
              </div>
            )}
          </div>

          <div className="grid gap-3 pt-2 text-center text-xs text-zinc-200 sm:grid-cols-3">
            <div className="rounded-xl border border-[#FF008C]/30 bg-[#121219] p-3">
              <Crown className="mx-auto mb-1.5 h-5 w-5 text-[#FF008C]" />
              <p className="font-bold">Artist Profile</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">Artwork, graphics &amp; piece map</p>
            </div>
            <div className="rounded-xl border border-[#00E5FF]/30 bg-[#121219] p-3">
              <Camera className="mx-auto mb-1.5 h-5 w-5 text-[#00E5FF]" />
              <p className="font-bold">Photographer Profile</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">Street shots &amp; artist credits</p>
            </div>
            <div className="rounded-xl border border-[#942BFF]/30 bg-[#121219] p-3">
              <MessageSquareHeart className="mx-auto mb-1.5 h-5 w-5 text-[#942BFF]" />
              <p className="font-bold">Reviewer Profile</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">1–5★ ratings &amp; like bonuses</p>
            </div>
          </div>
        </div>
      </div>

      {demoEnabled && demoUsers.length > 0 && (
        <section className="neon-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-white">Local Demo Account Switcher</h2>
              <p className="text-xs text-zinc-400">
                1-click sign-in as a seeded Artist, Photographer, Reviewer, or Admin for testing.
              </p>
            </div>
            <Shield className="h-5 w-5 text-[#FFE600]" />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                disabled={loadingEmail === u.email}
                onClick={() => handleDemoLogin(u.email)}
                className="flex items-center gap-3 rounded-xl border border-[#2B2B38] bg-[#121219] p-3 text-left transition hover:border-[#FF008C] disabled:opacity-50"
              >
                <img
                  src={u.avatarUrl}
                  alt={u.displayName}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{u.displayName}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <RolePill role={u.role} />
                    {u.homeCity && (
                      <span className="text-[10px] text-zinc-400">{u.homeCity.name}</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
