"use client";

import {
  Camera,
  CalendarDays,
  Crown,
  Flame,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Shield,
  Store,
  Trophy,
  User as UserIcon,
  X,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ROLE_META, type UserRole } from "@/lib/constants";

interface CityOption {
  id: string;
  slug: string;
  name: string;
}

function SiteHeaderInner({ cities }: { cities: CityOption[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCity = searchParams.get("city") || "all";

  const navItems = [
    { href: "/", label: "Feed", icon: Flame },
    { href: "/map", label: "Street Map", icon: MapPin },
    { href: "/leaderboard", label: "Wall Rank", icon: Trophy },
    { href: "/events", label: "Release Nights", icon: CalendarDays },
    { href: "/sponsors", label: "Sponsors", icon: Store },
  ];

  function handleCityChange(citySlug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (citySlug === "all") {
      params.delete("city");
    } else {
      params.set("city", citySlug);
    }
    const qs = params.toString();
    const targetPath =
      pathname === "/" || pathname === "/map" || pathname === "/leaderboard" || pathname === "/events" || pathname === "/sponsors"
        ? pathname
        : "/";
    router.push(qs ? `${targetPath}?${qs}` : targetPath);
  }

  const userRole = (session?.user?.role as UserRole | undefined) ?? "REVIEWER";
  const roleBadge = ROLE_META[userRole] ?? ROLE_META.REVIEWER;

  return (
    <header className="relative z-40 border-b border-[#2A2A3F] bg-[#08080F]">
      {/* Official Street Pulse Graffiti Banner */}
      <div className="relative mx-auto w-full max-w-7xl overflow-hidden">
        <Link href="/" className="block">
          <img
            src="/brand/banner-nights.png"
            alt="Street Pulse — The Urban Street Art Social Site"
            className="h-28 w-full object-cover object-top sm:h-40 md:h-48 lg:h-52"
          />
        </Link>

        {/* City Selector Floating Pill in Top-Right of Banner */}
        <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full border border-[#FF1E8E]/60 bg-[#08080F]/90 px-3 py-1.5 backdrop-blur-md">
          <MapPin className="h-3.5 w-3.5 text-[#FFD400]" />
          <label htmlFor="city-switcher" className="sr-only">
            Filter by City
          </label>
          <select
            id="city-switcher"
            value={activeCity}
            onChange={(e) => handleCityChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-white outline-none sm:text-sm"
          >
            <option value="all" className="bg-[#12121D] text-white">
              All Cities
            </option>
            {cities.map((c) => (
              <option key={c.id} value={c.slug} className="bg-[#12121D] text-white">
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Navigation Bar Docked Along Bottom Neon-Pink Strip */}
        <div className="border-t-2 border-[#FF1E8E] bg-[#0C0C16]/95 px-3 py-2.5 shadow-[0_0_25px_rgba(255,30,142,0.3)] sm:px-5">
          <div className="flex items-center justify-between gap-3">
            {/* Desktop Nav Links */}
            <nav className="hidden items-center gap-1.5 md:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const hrefWithCity =
                  activeCity !== "all" ? `${item.href}?city=${activeCity}` : item.href;
                return (
                  <Link
                    key={item.href}
                    href={hrefWithCity}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#FF1E8E] text-white shadow-[0_0_16px_rgba(255,30,142,0.55)]"
                        : "text-zinc-200 hover:bg-[#1E1E30] hover:text-[#FFD400]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Hamburger + Compact Brand */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-lg border border-[#2A2A3F] bg-[#161624] p-2 text-white"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <span className="font-graffiti text-sm text-[#FFD400]">STREET PULSE</span>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <Link
                href="/submit"
                className="flex items-center gap-1.5 rounded-lg bg-[#FFD400] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#08080F] transition hover:bg-[#ffe44d] sm:text-sm"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Drop Piece</span>
              </Link>

              {session?.user ? (
                <div className="flex items-center gap-2">
                  {session.user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="hidden items-center gap-1 rounded-lg border border-[#FFD400]/50 bg-[#FFD400]/10 px-2.5 py-1.5 text-xs font-semibold text-[#FFD400] sm:flex"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      Admin
                    </Link>
                  )}
                  <Link
                    href={
                      session.user.onboarded && session.user.handle
                        ? `/u/${session.user.handle}`
                        : "/onboarding"
                    }
                    className="flex items-center gap-2 rounded-lg border border-[#2A2A3F] bg-[#171726] px-2.5 py-1 text-xs font-semibold text-white hover:border-[#FF1E8E]"
                  >
                    <img
                      src={session.user.image || "/seed/avatar-default.svg"}
                      alt={session.user.name || "Profile"}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span className="hidden max-w-[110px] truncate sm:inline">
                      @{session.user.handle || "setup"}
                    </span>
                    <span
                      className={`hidden rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase lg:inline ${roleBadge.badgeClass}`}
                    >
                      {roleBadge.shortLabel}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    title="Sign Out"
                    className="rounded-lg border border-[#2A2A3F] bg-[#171726] p-1.5 text-zinc-300 hover:border-[#FF3131] hover:text-[#FF3131]"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/signin"
                  className="flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/60 bg-[#00E5FF]/15 px-3 py-1.5 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/25 sm:text-sm"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Google Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <nav className="mt-3 flex flex-col gap-1 border-t border-[#2A2A3F] pt-3 md:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                const hrefWithCity =
                  activeCity !== "all" ? `${item.href}?city=${activeCity}` : item.href;
                return (
                  <Link
                    key={item.href}
                    href={hrefWithCity}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-100 hover:bg-[#1E1E30]"
                  >
                    <Icon className="h-4 w-4 text-[#FF1E8E]" />
                    {item.label}
                  </Link>
                );
              })}
              {session?.user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#FFD400] hover:bg-[#1E1E30]"
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              {session?.user && (
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-300 hover:bg-[#1E1E30]"
                >
                  <UserIcon className="h-4 w-4" />
                  Account Settings
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>

      {/* Onboarding Nudge Banner if signed in via OAuth and not yet onboarded */}
      {session?.user && !session.user.onboarded && pathname !== "/onboarding" && (
        <div className="border-t border-[#FFD400]/40 bg-[#FFD400]/10 px-4 py-2 text-center text-xs font-medium text-[#FFD400]">
          Finish your Street Pulse profile: choose{" "}
          <span className="font-bold">Graffiti Artist</span>,{" "}
          <span className="font-bold">Photographer</span>, or{" "}
          <span className="font-bold">Reviewer</span>!{" "}
          <Link href="/onboarding" className="ml-2 underline hover:text-white">
            Complete Setup →
          </Link>
        </div>
      )}
    </header>
  );
}

export function SiteHeader({ cities }: { cities: CityOption[] }) {
  return (
    <Suspense fallback={<div className="h-36 bg-[#08080F]" />}>
      <SiteHeaderInner cities={cities} />
    </Suspense>
  );
}

export function RolePill({ role }: { role: string }) {
  const meta = ROLE_META[(role as UserRole) || "REVIEWER"] ?? ROLE_META.REVIEWER;
  const Icon =
    role === "ARTIST" ? Crown : role === "PHOTOGRAPHER" ? Camera : UserIcon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${meta.badgeClass}`}
    >
      <Icon className="h-3 w-3" />
      {meta.shortLabel}
    </span>
  );
}
