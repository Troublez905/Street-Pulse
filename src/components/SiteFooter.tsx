import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative mt-14 overflow-hidden border-t-2 border-[#FF008C]/50 bg-[#0B0B10] pb-20 pt-10 text-xs text-zinc-400 lg:pb-10">
      <img
        src="/brand/ui/footer-skyline.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-28 w-auto opacity-30 mix-blend-screen sm:h-36"
      />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-2">
          <p className="font-graffiti text-base text-[#FFE600]">STREET PULSE</p>
          <p className="font-semibold text-white">Where the Streets Come Alive.</p>
          <p className="text-zinc-400">
            Create. Capture. Connect. Compete.
            <br />
            Hamilton • Toronto • Niagara Falls
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-zinc-200">Explore</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/" className="hover:text-[#FF008C]">
                Home Feed
              </Link>
            </li>
            <li>
              <Link href="/map" className="hover:text-[#00E5FF]">
                Interactive Street Map
              </Link>
            </li>
            <li>
              <Link href="/leaderboard" className="hover:text-[#FFE600]">
                WallRanks Leaderboards
              </Link>
            </li>
            <li>
              <Link href="/captures" className="hover:text-[#00E5FF]">
                Community Captures
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-zinc-200">Community</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/artists" className="hover:text-[#FF008C]">
                Artist &amp; Creator Profiles
              </Link>
            </li>
            <li>
              <Link href="/news" className="hover:text-[#FFE600]">
                News &amp; Updates
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-[#FF008C]">
                Artist Release Nights
              </Link>
            </li>
            <li>
              <Link href="/sponsors" className="hover:text-[#FFE600]">
                Sponsors &amp; Top 10 Prizes
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-zinc-200">Site Info &amp; Account</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/about" className="hover:text-[#FFE600]">
                About Street Pulse
              </Link>
            </li>
            <li>
              <Link href="/submit" className="hover:text-[#FFE600]">
                Drop a Piece
              </Link>
            </li>
            <li>
              <Link href="/auth/signin" className="hover:text-[#00E5FF]">
                Google Sign In
              </Link>
            </li>
            <li>
              <Link href="/settings" className="hover:text-white">
                Profile Settings
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
