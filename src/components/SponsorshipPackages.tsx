"use client";

import { CheckCircle2, CreditCard, Mail, Phone, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface PackageItem {
  name: string;
  badge: string;
  monthlyPrice: string;
  yearlyPrice: string;
  yearlySavings: string;
  tone: string;
  highlight?: boolean;
  summary: string;
  includes: string[];
}

const PACKAGES: PackageItem[] = [
  {
    name: "Community Sponsor",
    badge: "Tier 1 • Starter",
    monthlyPrice: "$299 CAD",
    yearlyPrice: "$2,990 CAD",
    yearlySavings: "Save $598/yr (2 months free)",
    tone: "border-t-[#00E5FF]",
    summary: "Ideal for local shops, skate stores, and neighborhood businesses backing local art.",
    includes: [
      "Verified Sponsor Profile in the Street Pulse Directory",
      "Gold storefront pin on the Interactive Street Map",
      "City-targeted exposure across Hamilton, Toronto, or Niagara Falls",
      "Direct website, Instagram, and storefront address links",
      "Official Founding Sponsor badge on your listing",
    ],
  },
  {
    name: "Street Supporter",
    badge: "Tier 2 • Popular Local",
    monthlyPrice: "$449 CAD",
    yearlyPrice: "$4,490 CAD",
    yearlySavings: "Save $898/yr (2 months free)",
    tone: "border-t-[#FFE600]",
    summary: "Built for clothing brands, spray shops, and galleries promoting gear and drops.",
    includes: [
      "Everything in Tier 1 Community Sponsor",
      "Featured Sponsor card rotation on the Home Feed",
      "Monthly product or clothing drop promotion in News & Drops",
      "Tracked store banner & outbound click reporting",
      "Top 10 contest prize slot tie-ins & storefront promotion",
    ],
  },
  {
    name: "Wall Champion",
    badge: "Tier 3 • WallRanks",
    monthlyPrice: "$699 CAD",
    yearlyPrice: "$6,990 CAD",
    yearlySavings: "Save $1,398/yr (2 months free)",
    tone: "border-t-[#FF008C]",
    highlight: true,
    summary: "Own a WallRanks category prize strip and get constant visibility among top creators.",
    includes: [
      "Everything in Tier 2 Street Supporter",
      "Branded Top 10 Prize Banner on WallRanks (Weekly, Monthly, or Yearly)",
      "Co-branded winner announcements across Artists, Photographers, or Reviewers",
      "Priority placement in Street Pulse updates & Creator Directory",
      "50% off 3-Month Launch Special available ($1,048.50 CAD total)",
    ],
  },
  {
    name: "City Takeover",
    badge: "Tier 4 • Release Night",
    monthlyPrice: "$999 CAD",
    yearlyPrice: "$9,990 CAD",
    yearlySavings: "Save $1,998/yr (2 months free)",
    tone: "border-t-[#942BFF]",
    summary: "Headline our Monthly Artist Release Night and bring the top 3 artists live to your wall.",
    includes: [
      "Everything in Tier 3 Wall Champion",
      "Host the Monthly Top 3 Artist Release Night reveal at your wall or venue",
      "Sanctioned Sponsor Wall pin on the permanent Street Map",
      "Door-prize raffle & limited collab merch showcase at the reveal party",
      "50% off 3-Month Launch Special available ($1,498.50 CAD total)",
    ],
  },
];

const FOUNDING_3_PACKAGE: PackageItem = {
  name: "Founding 3 Launch Special (Tier 3 Wall Champion)",
  badge: "First 3 Businesses Only",
  monthlyPrice: "$1,000 CAD (4 Months)",
  yearlyPrice: "$1,000 CAD (4 Months)",
  yearlySavings: "Regular $2,796 value + Front-Page Feature & Full Header Ad",
  tone: "border-t-[#FFE600]",
  highlight: true,
  summary:
    "Full Tier 3 Wall Champion for 4 months + special front-page feature writeup + full-size front-page header ad.",
  includes: [
    "Full Tier 3 Wall Champion benefits for 4 full months",
    "Special Front-Page Feature Writeup spotlighting your business",
    "Full-Size Front-Page Header Advertisement placement",
  ],
};

export function SponsorshipPackages() {
  const [billing, setBilling] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [selectedPkg, setSelectedPkg] = useState<PackageItem | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cityName, setCityName] = useState("Hamilton");
  const [paymentMethod, setPaymentMethod] = useState<"INVOICE" | "STRIPE_LINK" | "FOUNDING_3_SPECIAL">("INVOICE");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [invoiceResult, setInvoiceResult] = useState<{
    referenceCode: string;
    stripeCheckoutUrl: string | null;
  } | null>(null);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  async function handleInvoiceSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPkg) return;
    setSubmitting(true);
    setInvoiceError(null);

    try {
      const amountLabel = billing === "MONTHLY" ? selectedPkg.monthlyPrice : selectedPkg.yearlyPrice;
      const res = await fetch("/api/sponsors/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          contactName,
          contactEmail,
          phone,
          cityName,
          packageName: selectedPkg.name,
          billingCycle: billing,
          amountLabel,
          paymentMethod,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInvoiceError(data.error || "Could not submit invoice request.");
        return;
      }
      setInvoiceResult({
        referenceCode: data.referenceCode,
        stripeCheckoutUrl: data.stripeCheckoutUrl ?? null,
      });
      if (data.stripeCheckoutUrl) {
        window.open(data.stripeCheckoutUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setInvoiceError("Network error submitting request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Billing Toggle + Founding 3 Launch Special */}
      <div className="space-y-4 rounded-2xl border border-[#FFE600]/45 bg-gradient-to-r from-[#FFE600]/10 via-[#101018] to-[#FF008C]/10 p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <p className="font-street text-xs font-extrabold uppercase tracking-wider text-[#FFE600]">
              Founding 3 Launch Special • Strictly First 3 Businesses ($1,000 CAD / 4 Months)
            </p>
            <p className="text-xs leading-relaxed text-zinc-200">
              Lock in <strong>4 full months of Tier 3 (Wall Champion)</strong> for{" "}
              <strong>$1,000 CAD</strong> (regular $2,796 value), plus a{" "}
              <strong>special front-page feature writeup</strong> and a{" "}
              <strong>full-size front-page header advertisement</strong>. Also available:{" "}
              <strong>50% off any 3-month package on Tier 3, Tier 4, or custom Tier 5</strong>.
              Always open to negotiating a partnership that gets your shop involved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedPkg(FOUNDING_3_PACKAGE);
                setPaymentMethod("FOUNDING_3_SPECIAL");
                setInvoiceResult(null);
                setInvoiceError(null);
              }}
              className="font-street shrink-0 rounded-xl bg-[#FFE600] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0D0D10] hover:bg-[#fff04d]"
            >
              Claim Founding 3 Spot ($1,000) →
            </button>

            <div className="inline-flex shrink-0 rounded-xl border border-[#2B2B38] bg-[#0D0D10] p-1">
              <button
                type="button"
                onClick={() => setBilling("MONTHLY")}
                className={`font-street rounded-lg px-4 py-1.5 text-xs font-bold uppercase transition ${
                  billing === "MONTHLY"
                    ? "bg-[#FF008C] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("YEARLY")}
                className={`font-street rounded-lg px-4 py-1.5 text-xs font-bold uppercase transition ${
                  billing === "YEARLY"
                    ? "bg-[#FFE600] text-[#0D0D10]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Yearly (2 Months Free)
              </button>
            </div>
          </div>
        </div>
        <p className="border-t border-[#2B2B38] pt-3 text-[11px] text-zinc-300">
          <strong className="text-[#4DF0FF]">Limited 100-Piece Co-Branded Merch Drops:</strong>{" "}
          Campaign posters promote online pre-sales on the front page capped strictly at 50 pieces,
          with the remaining 50 pieces reserved exclusively for live in-person drops. Custom Tier 5
          multi-city &amp; national paint-brand packages available by quote.
        </p>
      </div>

      {/* 4 Sponsorship Packages Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PACKAGES.map((pkg) => (
          <div
            key={pkg.name}
            className={`flex flex-col justify-between rounded-2xl border border-[#2B2B38] border-t-4 bg-[#14141A] p-5 ${
              pkg.tone
            } ${pkg.highlight ? "shadow-[0_0_28px_rgba(255,0,140,0.22)]" : ""}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-street rounded-full bg-[#0D0D10] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFE600]">
                  {pkg.badge}
                </span>
                {pkg.highlight && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#FF6BB5]">
                    <Sparkles className="h-3 w-3" /> Best Visibility
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-graffiti text-lg text-white">{pkg.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{pkg.summary}</p>

              <div className="mt-4 rounded-xl border border-[#262634] bg-[#0D0D10] p-3">
                <p className="font-street text-2xl font-extrabold text-[#FFE600]">
                  {billing === "MONTHLY" ? pkg.monthlyPrice : pkg.yearlyPrice}
                  <span className="ml-1 text-xs font-medium text-zinc-400">
                    /{billing === "MONTHLY" ? "month" : "year"}
                  </span>
                </p>
                {billing === "YEARLY" && (
                  <p className="mt-0.5 text-[11px] font-semibold text-[#00E5FF]">
                    {pkg.yearlySavings}
                  </p>
                )}
              </div>

              <ul className="mt-4 space-y-2 text-xs text-zinc-200">
                {pkg.includes.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 border-t border-[#262634] pt-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedPkg(pkg);
                  setInvoiceResult(null);
                  setInvoiceError(null);
                }}
                className={`font-street block w-full rounded-xl py-2.5 text-center text-xs font-extrabold uppercase tracking-wider transition ${
                  pkg.highlight
                    ? "pulse-btn-pink"
                    : "border border-[#2B2B38] bg-[#0D0D10] text-white hover:border-[#FFE600] hover:text-[#FFE600]"
                }`}
              >
                Claim {pkg.name} →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Direct Investing & Sponsorship Contact Box */}
      <div className="pulse-card-gold flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-graffiti text-base text-[#FFE600]">
            DIRECT INVESTING &amp; BRAND PARTNERSHIPS
          </p>
          <p className="text-xs text-zinc-300">
            Want to invest in Street Pulse, reserve a founding promo slot, or sponsor monthly
            clothing &amp; spray-paint giveaways? Reach out directly:
          </p>
          <p className="text-[11px] text-zinc-400">
            Note: Paid sponsorships and prize partnerships never influence organic WallRanks scores.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <a
            href="mailto:troublegolden905@gmail.com"
            className="inline-flex items-center gap-2 rounded-xl border border-[#FF008C]/50 bg-[#0D0D10] px-4 py-2 text-xs font-bold text-white hover:border-[#FF008C]"
          >
            <Mail className="h-4 w-4 text-[#FF008C]" />
            troublegolden905@gmail.com
          </a>
          <div className="flex flex-wrap gap-2">
            <a
              href="tel:3653246266"
              className="inline-flex items-center gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#0D0D10] px-4 py-2 text-xs font-bold text-[#4DF0FF] hover:border-[#00E5FF]"
            >
              <Phone className="h-4 w-4" />
              365-324-6266
            </a>
            <Link
              href="/media-kit"
              className="inline-flex items-center rounded-xl border border-[#FFE600]/60 bg-[#0D0D10] px-4 py-2 text-xs font-extrabold uppercase text-[#FFE600] hover:bg-[#FFE600]/15"
            >
              Printable Media Kit →
            </Link>
            <Link
              href="/sponsors"
              className="pulse-btn-pink inline-flex items-center rounded-xl px-4 py-2 text-xs font-extrabold uppercase"
            >
              Apply Online →
            </Link>
          </div>
        </div>
      </div>

      {/* Checkout & Invoice Request Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="neon-card w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#2B2B38] pb-3">
              <div>
                <p className="font-street text-[11px] font-bold uppercase tracking-wider text-[#FFE600]">
                  Sponsor Checkout &amp; Invoice Request
                </p>
                <h3 className="font-graffiti text-lg text-white">
                  {selectedPkg.name} ({billing === "MONTHLY" ? selectedPkg.monthlyPrice : selectedPkg.yearlyPrice})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                className="rounded-lg border border-[#2B2B38] p-1.5 text-zinc-400 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {invoiceResult ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#22C55E]/50 bg-[#22C55E]/10 p-4 text-xs text-zinc-200">
                  <p className="font-street text-sm font-extrabold uppercase text-[#86EFAC]">
                    Request Confirmed • {invoiceResult.referenceCode}
                  </p>
                  <p className="mt-1.5 leading-relaxed">
                    Your {selectedPkg.name} request is logged with Street Pulse HQ. Reference code{" "}
                    <strong className="text-[#FFE600]">{invoiceResult.referenceCode}</strong> has
                    been recorded for billing &amp; map-pin setup.
                  </p>
                </div>
                {invoiceResult.stripeCheckoutUrl && (
                  <a
                    href={invoiceResult.stripeCheckoutUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pulse-btn-pink flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold uppercase"
                  >
                    <CreditCard className="h-4 w-4" />
                    Proceed to Stripe Checkout →
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  className="w-full rounded-xl border border-[#2B2B38] bg-[#101018] py-2 text-xs font-bold text-zinc-300 hover:text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleInvoiceSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Business / Store Name"
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none focus:border-[#FF008C]"
                  />
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your Name"
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none focus:border-[#FF008C]"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Business Email"
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none focus:border-[#FF008C]"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number (optional)"
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none focus:border-[#FF008C]"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none"
                  >
                    <option value="Hamilton">Hamilton</option>
                    <option value="Toronto">Toronto</option>
                    <option value="Niagara Falls">Niagara Falls</option>
                    <option value="Multi-City">All Launch Cities</option>
                  </select>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value as "INVOICE" | "STRIPE_LINK" | "FOUNDING_3_SPECIAL"
                      )
                    }
                    className="rounded-xl border border-[#2B2B38] bg-[#0D0D14] px-3 py-2 text-white outline-none"
                  >
                    <option value="INVOICE">Send Formal Invoice (E-Transfer / Card)</option>
                    <option value="STRIPE_LINK">Direct Card / Stripe Checkout Link</option>
                    <option value="FOUNDING_3_SPECIAL">
                      Founding 3 Special ($1,000 / 4 Mo Tier 3 + Header Ad)
                    </option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional storefront address, custom negotiation terms, or 50% off 3-month Tier 3/4/5 inquiry..."
                  className="w-full rounded-xl border border-[#2B2B38] bg-[#0D0D14] p-3 text-white outline-none focus:border-[#FF008C]"
                />
                {invoiceError && (
                  <p className="rounded-lg bg-[#FF303F]/15 px-3 py-2 text-[#FCA5A5]">
                    {invoiceError}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedPkg(null)}
                    className="rounded-xl border border-[#2B2B38] px-4 py-2 font-bold text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="pulse-btn-pink rounded-xl px-5 py-2 font-extrabold uppercase tracking-wider disabled:opacity-50"
                  >
                    {submitting ? "Generating..." : "Submit Request →"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
