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
  const [demoEnabled, setDemoEnabled] = useState(true);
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
      <div className="neon-card overflow-hidden rounded-2xl">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[220px]">
            <img
              src="/brand/hero-urban-vibes.png"
              alt="Street Pulse Community"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center space-y-5 p-6 sm:p-8">
            <div>
              <span className="font-graffiti text-xs uppercase tracking-widest text-[#FFD400]">
                Join Street Pulse
              </span>
              <h1 className="mt-1 font-graffiti text-2xl text-white">Sign In with Google</h1>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                Sign in with your Google account, pick your handle, avatar, bio, and choose your
                account type: <strong className="text-[#FF6BB5]">Graffiti Artist</strong>,{" "}
                <strong className="text-[#4DF0FF]">Photographer</strong>, or{" "}
                <strong className="text-[#D8B4FE]">Reviewer</strong>.
              </p>
            </div>

            {googleEnabled ? (
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/onboarding" })}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#08080F] transition hover:bg-zinc-200"
              >
                <LogIn className="h-4 w-4" />
                Continue with Google
              </button>
            ) : (
              <div className="rounded-xl border border-[#FFD400]/40 bg-[#FFD400]/10 p-3.5 text-xs text-[#FFD400]">
                Google OAuth button activates automatically once{" "}
                <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> are added to{" "}
                <code>.env</code>. Use any local demo account below to test every role right now!
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-zinc-300">
              <div className="rounded-lg bg-[#141422] p-2">
                <Crown className="mx-auto mb-1 h-4 w-4 text-[#FF1E8E]" />
                Artist Profile
              </div>
              <div className="rounded-lg bg-[#141422] p-2">
                <Camera className="mx-auto mb-1 h-4 w-4 text-[#00E5FF]" />
                Photo Profile
              </div>
              <div className="rounded-lg bg-[#141422] p-2">
                <MessageSquareHeart className="mx-auto mb-1 h-4 w-4 text-[#A855F7]" />
                Reviewer Rank
              </div>
            </div>
          </div>
        </div>
      </div>

      {demoEnabled && demoUsers.length > 0 && (
        <section className="neon-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Local Demo Account Switcher
              </h2>
              <p className="text-xs text-zinc-400">
                1-click sign-in as a seeded Artist, Photographer, Reviewer, or Admin for testing.
              </p>
            </div>
            <Shield className="h-5 w-5 text-[#FFD400]" />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                disabled={loadingEmail === u.email}
                onClick={() => handleDemoLogin(u.email)}
                className="flex items-center gap-3 rounded-xl border border-[#2A2A3F] bg-[#12121D] p-3 text-left transition hover:border-[#FF1E8E] disabled:opacity-50"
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
