import { AlertTriangle, Camera, CheckCircle2, Flag, Mail, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PageHeroBanner } from "@/components/SectionHeader";

export default function CommunityGuidelinesPage() {
  return (
    <div className="space-y-8">
      <PageHeroBanner
        kicker="Culture Respect & Legal-Wall Standards"
        title="COMMUNITY GUIDELINES"
        description="Street Pulse exists to showcase street art, graffiti murals, and urban photography in a positive, community-first environment across Hamilton, Toronto, and Niagara Falls."
        imageSrc="/brand/ui/card-event-jam.webp"
        imageAlt="Street Pulse Community Guidelines"
        tone="pink"
        imageClassName="object-cover object-right opacity-25"
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="pulse-card-gold rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#FFE600]">
            <MapPin className="h-4 w-4" />
            1. Wall Classification &amp; Legal Art Focus
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Every spot on the Street Pulse Interactive Map is labeled clearly so artists,
            photographers, and local business sponsors know what belongs where:
          </p>
          <ul className="space-y-1.5 text-xs text-zinc-200">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
              <span>
                <strong>Legal Walls &amp; Commissioned Murals:</strong> Sanctioned city walls,
                permitted alley galleries, and business-commissioned murals.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF008C]" />
              <span>
                <strong>Sponsor Walls:</strong> Host walls partnered with local shops for Monthly
                Top 3 Artist Release Nights.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
              <span>
                <strong>Street Sightings:</strong> Existing public art documented by photographers
                for viewing and appreciation (using Nearest Intersection when appropriate).
              </span>
            </li>
          </ul>
        </section>

        <section className="pulse-card-pink rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#FF6BB5]">
            <AlertTriangle className="h-4 w-4" />
            2. Zero Vandalism Promotion or Doxxing
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Do not post tutorials, requests, or incitement to deface private homes, small
            businesses, places of worship, or transit infrastructure. Never share private home
            addresses, license plates, or personal identities of artists without explicit permission.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#4DF0FF]">
            <Camera className="h-4 w-4" />
            3. Photographer &amp; Muralist Credit Etiquette
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Photographers uploading shots of murals should link or credit the original muralist
            whenever known. Only claim a piece under your own Artist profile if you painted or
            created the work yourself.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-street text-sm font-extrabold uppercase tracking-wider text-[#D8B4FE]">
            <ShieldCheck className="h-4 w-4" />
            4. Constructive Critique &amp; Fair Ratings
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Keep 1 to 5 star reviews and comments focused on lettering, composition, colorwork,
            camera framing, and mural craft. Hate speech, threats, brigading, and fake vote rings
            result in immediate content removal or account suspension.
          </p>
        </section>
      </div>

      <section className="pulse-card-cyan flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-graffiti text-base text-white">
            <Flag className="h-4 w-4 text-[#00E5FF]" />
            PROPERTY OWNER &amp; MURAL REMOVAL REQUESTS
          </h2>
          <p className="text-xs text-zinc-300">
            Need a wall pin marked as Buffed/Archived, or need a location or post removed? Use the
            Report action on any post or email Branded Creations directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="mailto:troublegolden905@gmail.com?subject=Street%20Pulse%20Moderation%20or%20Wall%20Removal"
            className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#0D0D10] px-4 py-2 text-xs font-bold text-[#4DF0FF]"
          >
            <Mail className="h-4 w-4" />
            troublegolden905@gmail.com
          </a>
          <Link
            href="/map"
            className="pulse-btn-pink inline-flex items-center rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
          >
            Explore Street Map →
          </Link>
        </div>
      </section>
    </div>
  );
}
