import { Mail, Scale, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { PageHeroBanner } from "@/components/SectionHeader";

export default function TermsPage() {
  return (
    <div className="space-y-8">
      <PageHeroBanner
        kicker="Site Governance & Partner Rules"
        title="TERMS OF SERVICE"
        description="Effective December 2026. Governing accounts, uploaded street art and photography, WallRanks competition fairness, sponsorships, and Artist Release Nights."
        imageSrc="/brand/ui/card-trending-wall.webp"
        imageAlt="Street Pulse Terms of Service"
        tone="cyan"
        imageClassName="object-cover object-right opacity-25"
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#FFE600]">
            1. Acceptance &amp; Eligibility
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            By accessing or using Street Pulse (operated by Branded Creations), you agree to these
            Terms of Service and our{" "}
            <Link href="/community-guidelines" className="text-[#4DF0FF] underline">
              Community Guidelines
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-[#4DF0FF] underline">
              Privacy Policy
            </Link>
            . You must be at least 13 years old (or the age of digital consent in your jurisdiction)
            to create an account, upload media, or post reviews.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#FFE600]">
            2. Accounts &amp; Google OAuth
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Member accounts authenticate through Google OAuth. You are responsible for safeguarding
            your login credentials, maintaining accurate handle and role selections (Artist,
            Photographer, or Reviewer), and refraining from impersonating another creator or sponsor
            storefront.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#4DF0FF]">
            3. Creator Content Ownership &amp; License
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            You retain ownership of original artwork, murals, graphics, and photographs you upload to
            Street Pulse. By publishing content on the platform, you grant Street Pulse a
            non-exclusive, worldwide, royalty-free license to display, resize, strip EXIF/GPS
            metadata, and showcase your uploads inside feeds, city wall maps, WallRanks highlights,
            and event recaps while crediting your profile handle.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#FF6BB5]">
            4. Legal Wall &amp; Conduct Standards
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Street Pulse celebrates legal walls, commissioned murals, sanctioned Sponsor Walls, and
            public street-art documentation. You agree not to upload content depicting or promoting
            private-property vandalism, trespassing instructions, harassment, hate speech, or private
            personal information.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#FFE600]">
            5. WallRanks Integrity &amp; Sponsorships
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Organic Weekly, Monthly, and Yearly WallRanks standings are calculated from verified
            community 1 to 5 star ratings, written critiques, and helpful likes. Vote manipulation,
            multi-account farming, or bot rating results in disqualification. Paid sponsors and
            prize donors receive visibility and map placement but never influence ranking math.
          </p>
        </section>

        <section className="neon-card rounded-2xl p-6 space-y-2.5">
          <h2 className="font-street text-sm font-extrabold uppercase tracking-wider text-[#D8B4FE]">
            6. Release Nights, Prizes &amp; Liability
          </h2>
          <p className="text-xs leading-relaxed text-zinc-300">
            Monthly Artist Release Nights and partner prize giveaways are subject to venue
            capacity, local regulations, and sponsor availability. Street Pulse provides the
            platform &ldquo;as is&rdquo; without warranties and is not liable for indirect damages
            arising from third-party venues, offline meetups, or sponsor product fulfillment.
          </p>
        </section>
      </div>

      <section className="pulse-card-cyan flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-graffiti text-base text-white">
            <Scale className="h-4 w-4 text-[#00E5FF]" />
            TAKEDOWNS, COPYRIGHT &amp; LEGAL INQUIRIES
          </h2>
          <p className="text-xs text-zinc-300">
            To request copyright removal, property wall takedown, or policy clarification, reach
            Branded Creations directly or use the in-app report tool on any post.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="mailto:troublegolden905@gmail.com?subject=Street%20Pulse%20Terms%20or%20Takedown%20Request"
            className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#0D0D10] px-4 py-2 text-xs font-bold text-[#4DF0FF]"
          >
            <Mail className="h-4 w-4" />
            troublegolden905@gmail.com
          </a>
          <Link
            href="/community-guidelines"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2B2B38] bg-[#0D0D10] px-4 py-2 text-xs font-bold text-white"
          >
            <ShieldAlert className="h-4 w-4 text-[#FF008C]" />
            Community Guidelines
          </Link>
        </div>
      </section>
    </div>
  );
}
