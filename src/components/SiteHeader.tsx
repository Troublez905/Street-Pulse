"use client";

import {
  CalendarDays,
  Camera,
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
    { href: "/", label: "Home", icon: Flame },
    { href: "/map", label: "Street Map", icon: MapPin },
    { href: "/leaderboard", label: "WallRanks", icon: Trophy },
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
      pathname === "/" ||
      pathname === "/map" ||
      pathname === "/leaderboard" ||
      pathname === "/events" ||
      pathname === "/sponsors"
        ? pathname
        : "/";
    router.push(qs ? `${targetPath}?${qs}` : targetPath);
  }

  const userRole = (session?.user?.role as UserRole | undefined) ?? "REVIEWER";
  const roleBadge = ROLE_META[userRole] ?? ROLE_META.REVIEWER;

  return (
    <>
      <header className="relative z-40 border-b border-[#2B2B38] bg-[#0D0D10]">
        {/* Official Street Pulse Skyline Header Banner */}
        <div className="relative mx-auto w-full max-w-7xl overflow-hidden">
          <Link href="/" className="group relative block">
            <img
              src="/brand/ui/header-skyline-banner.webp"
              alt="Street Pulse — Where the Streets Come Alive"
              className="h-24 w-full object-cover object-center sm:h-28 md:h-32"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0D0D10]/70" />
          </Link>

          {/* Official Tagline + City Switcher Pill */}
          <div className="absolute right-3 top-2.5 flex items-center gap-2">
            <span className="hidden rounded-full border border-[#FFE600]/40 bg-[#0D0D10]/90 px-3 py-1 text-[11px] font-bold tracking-wide text-[#FFE600] backdrop-blur-md lg:inline-block">
              Where the Streets Come Alive.
            </span>
            <div className="flex items-center gap-1.5 rounded-full border border-[#FF008C]/70 bg-[#0D0D10]/90 px-3 py-1 backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#FFE600]" />
              <label htmlFor="city-switcher" className="sr-only">
                Filter by City
              </label>
              <select
                id="city-switcher"
                value={activeCity}
                onChange={(e) => handleCityChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white outline-none sm:text-sm"
              >
                <option value="all" className="bg-[#14141A] text-white">
                  All Cities
                </option>
                {cities.map((c) => (
                  <option key={c.id} value={c.slug} className="bg-[#14141A] text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Primary Navigation Bar */}
          <div className="border-t-2 border-[#FF008C] bg-[#101016]/95 px-3 py-2.5 shadow-[0_0_28px_rgba(255,0,140,0.3)] sm:px-5">
            <div className="flex items-center justify-between gap-3">
              {/* Desktop Nav Pills */}
              <nav className="hidden items-center gap-1.5 md:flex">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  const hrefWithCity =
                    activeCity !== "all" ? `${item.href}?city=${activeCity}` : item.href;
                  return (
                    <Link
                      key={item.href}
                      href={hrefWithCity}
                      className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-bold transition ${
                        active
                          ? "bg-[#FF008C] text-white shadow-[0_0_18px_rgba(255,0,140,0.55)]"
                          : "text-zinc-200 hover:bg-[#1E1E2B] hover:text-[#FFE600]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile Menu Button */}
              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  className="rounded-lg border border-[#2B2B38] bg-[#161622] p-2 text-white"
                  aria-label="Toggle Menu"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <span className="font-graffiti text-sm text-[#FFE600]">STREET PULSE</span>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-2">
                <Link
                  href="/submit"
                  className="flex items-center gap-1.5 rounded-xl bg-[#FFE600] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#0D0D10] transition hover:bg-[#fff05a] sm:text-sm"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Drop Piece</span>
                </Link>

                {session?.user ? (
                  <div className="flex items-center gap-2">
                    {session.user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        className="hidden items-center gap-1 rounded-xl border border-[#FFE600]/50 bg-[#FFE600]/10 px-2.5 py-1.5 text-xs font-bold text-[#FFE600] sm:flex"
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
                      className="flex items-center gap-2 rounded-xl border border-[#2B2B38] bg-[#171722] px-2.5 py-1 text-xs font-semibold text-white hover:border-[#FF008C]"
                    >
                      <img
                        src={session.user.image || "/brand/avatars/avatar-01.webp"}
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
                      className="rounded-xl border border-[#2B2B38] bg-[#171722] p-1.5 text-zinc-300 hover:border-[#FF303F] hover:text-[#FF303F]"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/auth/signin"
                    className="flex items-center gap-1.5 rounded-xl border border-[#00E5FF]/60 bg-[#00E5FF]/15 px-3 py-1.5 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/25 sm:text-sm"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile Drawer */}
            {mobileOpen && (
              <nav className="mt-3 flex flex-col gap-1 border-t border-[#2B2B38] pt-3 md:hidden">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const hrefWithCity =
                    activeCity !== "all" ? `${item.href}?city=${activeCity}` : item.href;
                  return (
                    <Link
                      key={item.href}
                      href={hrefWithCity}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-100 hover:bg-[#1E1E2B]"
                    >
                      <Icon className="h-4 w-4 text-[#FF008C]" />
                      {item.label}
                    </Link>
                  );
                })}
                {session?.user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#FFE600] hover:bg-[#1E1E2B]"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
                {session?.user && (
                  <Link
                    href="/settings"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-300 hover:bg-[#1E1E2B]"
                  >
                    <UserIcon className="h-4 w-4" />
                    Account Settings
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>

        {/* Onboarding Nudge Banner */}
        {session?.user && !session.user.onboarded && pathname !== "/onboarding" && (
          <div className="border-t border-[#FFE600]/40 bg-[#FFE600]/10 px-4 py-2 text-center text-xs font-medium text-[#FFE600]">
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t-2 border-[#FF008C]/60 bg-[#0D0D10]/95 px-2 py-2 backdrop-blur-md md:hidden">
        {[
          { href: "/", label: "Home", icon: Flame },
          { href: "/map", label: "Map", icon: MapPin },
          { href: "/submit", label: "Drop", icon: PlusCircle },
          { href: "/leaderboard", label: "WallRanks", icon: Trophy },
          { href: "/events", label: "Events", icon: CalendarDays },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                active ? "text-[#FF008C]" : "text-zinc-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function SiteHeader({ cities }: { cities: CityOption[] }) {
  return (
    <Suspense fallback={<div className="h-32 bg-[#0D0D10]" />}>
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
