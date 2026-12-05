import { EyeOff, Lock, Mail, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PageHeroBanner } from "@/components/SectionHeader";

export default function PrivacyPage() {
  return (
    <div className="space-y-8">
      <PageHeroBanner
        kicker="Data Protection & EXIF Privacy"
        title="PRIVACY POLICY"
        description="Effective December 2026. How Street Pulse protects creator privacy, strips camera EXIF/GPS metadata on upload, and safeguards account records."
        imageSrc="/brand/ui/card-mural-queen.webp"
        imageAlt="Street Pulse Privacy Policy"
        tone="purple"
        imageClassName="object-cover object-right opacity-25"
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#D8B4FE]">
            1. Information We Collect
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            When you sign in via Google OAuth, we store your email address, display name, chosen
            handle, avatar image, selected role, and home launch city. We also store artworks,
            photographs, comments, 1 to 5 star reviews, wall pins you intentionally submit, and any
            sponsor inquiries submitted through the Partners page.
          </p>
        </section>

        <section className="pulse-card-cyan rounded-2xl p-6 space-y-2.5">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#4DF0FF]">
            <EyeOff className="h-4 w-4" />
            2. Automatic EXIF &amp; GPS Stripping
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Every uploaded piece, photograph, and custom avatar is automatically processed server-side
            with Sharp to strip hidden camera EXIF and raw GPS coordinates before storage. Public
            wall pins only appear when you explicitly choose a wall or place a pin on the map, with
            support for Exact Pin or Nearest Intersection precision.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#FFE600]">
            <Lock className="h-4 w-4" />
            3. Private Emails &amp; Public Profiles
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Your Google account email is never exposed publicly on creator profiles, feeds,
            leaderboards, or API payloads. Public pages only display your chosen handle, display
            name, avatar, bio, social links you add, and public submissions.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#FF6BB5]">
            <MapPin className="h-4 w-4" />
            4. Cookies &amp; Third-Party Services
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Street Pulse uses strictly necessary session cookies via NextAuth to keep you signed in.
            The interactive street map loads public map tiles from OpenStreetMap, CARTO, and Esri
            servers, and the application is hosted on Vercel with PostgreSQL storage.
          </p>
        </section>
      </div>

      <section className="pulse-card-pink flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-graffiti text-base text-white">
            <ShieldCheck className="h-4 w-4 text-[#FF008C]" />
            DATA ACCESS &amp; DELETION REQUESTS
          </h2>
          <p className="text-xs text-zinc-300">
            Want to export or permanently delete your Street Pulse account, photos, or map pins?
            Email Branded Creations and we will process your request promptly.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="mailto:troublegolden905@gmail.com?subject=Street%20Pulse%20Privacy%20or%20Deletion%20Request"
            className="inline-flex items-center gap-2 rounded-xl border border-[#FF008C]/50 bg-[#0D0D10] px-4 py-2 text-xs font-bold text-white"
          >
            <Mail className="h-4 w-4 text-[#FF008C]" />
            troublegolden905@gmail.com
          </a>
          <Link
            href="/terms"
            className="inline-flex items-center rounded-xl border border-[#2B2B38] bg-[#0D0D10] px-4 py-2 text-xs font-bold text-zinc-200"
          >
            Terms of Service →
          </Link>
        </div>
      </section>
    </div>
  );
}
