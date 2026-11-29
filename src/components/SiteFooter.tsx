import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-[#2A2A3F] bg-[#0B0B13] py-8 text-xs text-zinc-400">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-graffiti text-sm text-[#FFD400]">STREET PULSE</p>
          <p className="mt-1 text-zinc-400">
            Urban Street Art Social Site • Hamilton • Toronto • Niagara Falls
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-zinc-300">
          <Link href="/map" className="hover:text-[#00E5FF]">
            Street Art Map
          </Link>
          <Link href="/leaderboard" className="hover:text-[#FFD400]">
            Wall Rank Leaderboards
          </Link>
          <Link href="/events" className="hover:text-[#FF1E8E]">
            Artist Release Nights
          </Link>
          <Link href="/sponsors" className="hover:text-[#FFD400]">
            Sponsor &amp; Contests
          </Link>
          <Link href="/settings" className="hover:text-white">
            Profile Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}
