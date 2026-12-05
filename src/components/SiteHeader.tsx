"use client";

import {
  Camera,
  Crown,
  Flame,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Newspaper,
  PlusCircle,
  Shield,
  Store,
  Trophy,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { NotificationBell } from "@/components/NotificationBell";
import { ROLE_META, type UserRole } from "@/lib/constants";

interface CityOption {
  id: string;
  slug: string;
  name: string;
}

const CITY_AWARE_ROUTES = new Set([
  "/",
  "/map",
  "/leaderboard",
  "/artists",
  "/captures",
  "/news",
  "/events",
  "/sponsors",
]);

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
    { href: "/artists", label: "Artists", icon: Users },
    { href: "/captures", label: "Captures", icon: Camera },
    { href: "/news", label: "News", icon: Newspaper },
    { href: "/about", label: "About", icon: Info },
  ];

  function handleCityChange(citySlug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (citySlug === "all") {
      params.delete("city");
    } else {
      params.set("city", citySlug);
    }
    const qs = params.toString();
    const targetPath = CITY_AWARE_ROUTES.has(pathname) ? pathname : "/";
    router.push(qs ? `${targetPath}?${qs}` : targetPath);
  }

  function buildHref(baseHref: string) {
    if (activeCity === "all" || !CITY_AWARE_ROUTES.has(baseHref)) return baseHref;
    return `${baseHref}?city=${activeCity}`;
  }

  const userRole = (session?.user?.role as UserRole | undefined) ?? "REVIEWER";
  const roleBadge = ROLE_META[userRole] ?? ROLE_META.REVIEWER;

  return (
    <>
      {/* Non-sticky top brand banner */}
      <header className="relative bg-[#0D0D10]">
        <div className="relative mx-auto w-full max-w-7xl overflow-hidden">
          <Link href="/" className="block">
            <img
              src="/brand/ui/header-skyline-banner.webp"
              alt="Street Pulse — Where the Streets Come Alive"
              className="h-24 w-full object-cover object-center sm:h-28 md:h-32"
            />
          </Link>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/30 to-transparent" />
        </div>
      </header>

      {/* Docked Sticky Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="sticky top-0 z-50 border-b border-[#2B2B38] bg-[#0D0D10]/95 shadow-[0_6px_22px_rgba(255,0,140,0.22)] backdrop-blur-md"
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-[#FF008C] via-[#FFE600] to-[#FF008C]" />
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-2 px-3 xl:px-5">
          {/* Desktop 7-Route Nav */}
          <div className="hidden items-center gap-0.5 lg:flex xl:gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={buildHref(item.href)}
                  className={`font-street relative flex h-12 items-center gap-1.5 whitespace-nowrap px-2 text-xs font-bold uppercase tracking-wider transition xl:px-3 ${
                    active
                      ? "bg-[#FF008C]/15 text-[#F5F5F5]"
                      : "text-zinc-400 hover:bg-[#14141A] hover:text-[#FFE600]"
                  }`}
                >
                  <Icon className={`h-[15px] w-[15px] ${active ? "text-[#FF008C]" : ""}`} />
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#FF008C] shadow-[0_0_10px_#FF008C]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile / Tablet Left Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-lg border border-[#2B2B38] bg-[#14141A] p-1.5 text-white"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="font-graffiti text-sm text-[#FFE600]">
              STREET PULSE
            </Link>
          </div>

          {/* Right Action Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
            <div className="hidden h-8 items-center gap-1 rounded-lg border border-[#2B2B38] bg-[#14141A] px-2 sm:flex">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FFE600]" />
              <label htmlFor="city-switcher" className="sr-only">
                Filter by City
              </label>
              <select
                id="city-switcher"
                value={activeCity}
                onChange={(e) => handleCityChange(e.target.value)}
                className="max-w-[116px] truncate bg-transparent text-xs font-semibold text-white outline-none"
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

            <Link
              href="/submit"
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#FFE600] px-3 text-xs font-extrabold uppercase tracking-wide text-[#0D0D10] transition hover:bg-[#fff05a]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Drop Piece</span>
            </Link>

            {session?.user ? (
              <div className="flex items-center gap-1.5">
                <NotificationBell />
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="hidden h-8 items-center gap-1 rounded-lg border border-[#FFE600]/50 bg-[#FFE600]/10 px-2 text-xs font-bold text-[#FFE600] xl:inline-flex"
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
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[#2B2B38] bg-[#14141A] px-2 text-xs font-semibold text-white hover:border-[#FF008C]"
                  title={`@${session.user.handle || "setup"}`}
                >
                  <img
                    src={session.user.image || "/brand/avatars/avatar-01.webp"}
                    alt={session.user.name || "Profile"}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                  <span className="hidden max-w-[100px] truncate xl:inline">
                    @{session.user.handle || "setup"}
                  </span>
                  <span
                    className={`hidden rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase 2xl:inline ${roleBadge.badgeClass}`}
                  >
                    {roleBadge.shortLabel}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  title="Sign Out"
                  className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#2B2B38] bg-[#14141A] text-zinc-300 hover:border-[#FF303F] hover:text-[#FF303F] sm:inline-flex"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth/signin"
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#00E5FF]/60 bg-[#00E5FF]/10 px-3 text-xs font-bold text-[#4DF0FF] transition hover:bg-[#00E5FF]/20"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Expandable Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#2B2B38] bg-[#0D0D10] px-4 py-3 lg:hidden">
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#2B2B38] bg-[#14141A] px-3 py-2 sm:hidden">
              <MapPin className="h-4 w-4 text-[#FFE600]" />
              <select
                value={activeCity}
                onChange={(e) => {
                  handleCityChange(e.target.value);
                  setMobileOpen(false);
                }}
                className="w-full bg-transparent text-xs font-semibold text-white outline-none"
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

            <div className="grid gap-1 sm:grid-cols-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={buildHref(item.href)}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                      active ? "bg-[#FF008C]/20 text-white" : "text-zinc-200 hover:bg-[#14141A]"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#FF008C]" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/battles"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-200 hover:bg-[#14141A]"
              >
                <Flame className="h-4 w-4 text-[#FF008C]" />
                Wall Battles
              </Link>
              <Link
                href="/sponsors"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-200 hover:bg-[#14141A]"
              >
                <Store className="h-4 w-4 text-[#FFE600]" />
                Sponsors &amp; Prizes
              </Link>
              {session?.user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#FFE600] hover:bg-[#14141A]"
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              {session?.user && (
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-300 hover:bg-[#14141A]"
                >
                  <UserIcon className="h-4 w-4" />
                  Account Settings
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Onboarding Nudge Banner */}
        {session?.user && !session.user.onboarded && pathname !== "/onboarding" && (
          <div className="border-t border-[#FFE600]/40 bg-[#FFE600]/10 px-4 py-1.5 text-center text-xs font-medium text-[#FFE600]">
            Finish your Street Pulse profile: choose{" "}
            <span className="font-bold">Graffiti Artist</span>,{" "}
            <span className="font-bold">Photographer</span>, or{" "}
            <span className="font-bold">Reviewer</span>!{" "}
            <Link href="/onboarding" className="ml-2 underline hover:text-white">
              Complete Setup →
            </Link>
          </div>
        )}
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t-2 border-[#FF008C]/60 bg-[#0D0D10]/95 px-2 py-2 backdrop-blur-md lg:hidden">
        {[
          { href: "/", label: "Home", icon: Flame },
          { href: "/map", label: "Map", icon: MapPin },
          { href: "/submit", label: "Drop", icon: PlusCircle },
          { href: "/leaderboard", label: "WallRanks", icon: Trophy },
          { href: "/news", label: "News", icon: Newspaper },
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
    <Suspense fallback={<div className="h-36 bg-[#0D0D10]" />}>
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
