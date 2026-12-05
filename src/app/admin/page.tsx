"use client";

import { Check, MapPin, Shield, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface SponsorRow {
  id: string;
  name: string;
  category: string;
  status: string;
  tier: string;
  contactEmail: string;
  viewCount?: number;
  clickCount?: number;
  city: { name: string };
}

interface ReportRow {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  reporter: { handle: string };
}

interface CityRow {
  id: string;
  name: string;
  slug: string;
  region: string;
}

interface InvoiceRow {
  id: string;
  referenceCode: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  packageName: string;
  billingCycle: string;
  amountLabel: string;
  paymentMethod: string;
  status: string;
}

export default function AdminPage() {
  const { data: session } = useSession();
  const [sponsors, setSponsors] = useState<SponsorRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [cities, setCities] = useState<CityRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [cityName, setCityName] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [cityRegion, setCityRegion] = useState("Ontario");
  const [cityLat, setCityLat] = useState("43.1594");
  const [cityLng, setCityLng] = useState("-79.2469");

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/admin");
    if (res.ok) {
      const data = await res.json();
      setSponsors(data.sponsors || []);
      setReports(data.reports || []);
      setCities(data.cities || []);
      setInvoices(data.invoiceRequests || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateSponsor(sponsorId: string, status: "ACTIVE" | "PAUSED") {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_SPONSOR", sponsorId, status }),
    });
    loadData();
  }

  async function resolveReport(reportId: string, status: "RESOLVED" | "DISMISSED") {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESOLVE_REPORT", reportId, status }),
    });
    loadData();
  }

  async function updateInvoice(invoiceId: string, status: "PENDING" | "INVOICED" | "PAID") {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_INVOICE", invoiceId, status }),
    });
    loadData();
  }

  async function addCity(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_CITY",
        name: cityName,
        slug: citySlug,
        region: cityRegion,
        country: "Canada",
        centerLat: Number(cityLat),
        centerLng: Number(cityLng),
      }),
    });
    if (res.ok) {
      setCityName("");
      setCitySlug("");
      loadData();
    }
  }

  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="neon-card mx-auto max-w-lg rounded-2xl p-8 text-center">
        <Shield className="mx-auto h-8 w-8 text-[#FFD400]" />
        <h1 className="mt-3 text-lg font-extrabold text-white">Curator Admin Required</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Sign in as Street Pulse HQ (Admin) from the Sign In page to manage sponsors, cities, and
          moderation reports.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-graffiti text-2xl text-white sm:text-3xl">
          Street Pulse Curator Admin
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Approve store sponsors, expand into new cities, and review community reports.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading admin console...</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Sponsor Approvals */}
          <section className="neon-card rounded-2xl p-5">
            <h2 className="text-base font-extrabold text-white">
              Sponsors ({sponsors.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {sponsors.map((sp) => (
                <div
                  key={sp.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#12121D] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{sp.name}</p>
                    <p className="text-zinc-400">
                      {sp.city.name} • {sp.category} •{" "}
                      <span className="font-bold text-[#FFD400]">{sp.status}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#4DF0FF]">
                      ROI Telemetry: {sp.viewCount ?? 0} views • {sp.clickCount ?? 0} clicks
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateSponsor(sp.id, "ACTIVE")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E]/20 px-2.5 py-1 font-bold text-[#86EFAC]"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSponsor(sp.id, "PAUSED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FF3131]/20 px-2.5 py-1 font-bold text-[#fca5a5]"
                    >
                      <X className="h-3.5 w-3.5" /> Pause
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Add New City */}
          <section className="neon-card rounded-2xl p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
              <MapPin className="h-4 w-4 text-[#00E5FF]" />
              Expand Cities ({cities.length} Active)
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {cities.map((c) => (
                <span
                  key={c.id}
                  className="rounded-full bg-[#1C1C2E] px-2.5 py-1 text-xs font-semibold text-zinc-200"
                >
                  {c.name}
                </span>
              ))}
            </div>

            <form onSubmit={addCity} className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                placeholder="City Name (e.g. St. Catharines)"
                className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={citySlug}
                onChange={(e) => setCitySlug(e.target.value)}
                placeholder="slug (e.g. st-catharines)"
                className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={cityRegion}
                onChange={(e) => setCityRegion(e.target.value)}
                placeholder="Province / State"
                className="rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={cityLat}
                  onChange={(e) => setCityLat(e.target.value)}
                  placeholder="Lat"
                  className="w-1/2 rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={cityLng}
                  onChange={(e) => setCityLng(e.target.value)}
                  placeholder="Lng"
                  className="w-1/2 rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-extrabold uppercase text-[#08080F] sm:col-span-2"
              >
                Add City to Street Pulse
              </button>
            </form>
          </section>

          {/* Moderation Reports */}
          <section className="neon-card rounded-2xl p-5 lg:col-span-2">
            <h2 className="text-base font-extrabold text-white">
              Community Reports ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="mt-2 text-xs text-zinc-400">No open reports.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#12121D] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {rep.targetType} ({rep.targetId}) — {rep.status}
                      </p>
                      <p className="text-zinc-300">
                        @{rep.reporter.handle}: {rep.reason}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveReport(rep.id, "RESOLVED")}
                        className="rounded-lg bg-[#22C55E]/20 px-2.5 py-1 font-bold text-[#86EFAC]"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveReport(rep.id, "DISMISSED")}
                        className="rounded-lg bg-zinc-700/40 px-2.5 py-1 font-bold text-zinc-300"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sponsor Invoice & Checkout Requests */}
          <section className="neon-card rounded-2xl p-5 lg:col-span-2">
            <h2 className="text-base font-extrabold text-white">
              Sponsor Invoice &amp; Checkout Requests ({invoices.length})
            </h2>
            {invoices.length === 0 ? (
              <p className="mt-2 text-xs text-zinc-400">No sponsor checkout or invoice requests yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#12121D] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {inv.referenceCode} • {inv.businessName} —{" "}
                        <span className="text-[#FFD400]">{inv.status}</span>
                      </p>
                      <p className="text-zinc-300">
                        {inv.packageName} ({inv.billingCycle} • {inv.amountLabel}) • {inv.paymentMethod} •{" "}
                        {inv.contactName} ({inv.contactEmail})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => updateInvoice(inv.id, "INVOICED")}
                        className="rounded-lg bg-[#00E5FF]/20 px-2.5 py-1 font-bold text-[#4DF0FF]"
                      >
                        Mark Invoiced
                      </button>
                      <button
                        type="button"
                        onClick={() => updateInvoice(inv.id, "PAID")}
                        className="rounded-lg bg-[#22C55E]/20 px-2.5 py-1 font-bold text-[#86EFAC]"
                      >
                        Mark Paid
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
