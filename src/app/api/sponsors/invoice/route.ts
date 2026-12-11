import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { notifyNewSponsorInquiry } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

const invoiceSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  contactName: z.string().trim().min(2, "Contact name is required").max(100),
  contactEmail: z.string().trim().email("Valid email required"),
  phone: z.string().trim().max(40).default(""),
  cityName: z.string().trim().max(60).default("Hamilton"),
  packageName: z.string().trim().min(2).max(80),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]).default("MONTHLY"),
  amountLabel: z.string().trim().min(2).max(60),
  paymentMethod: z.enum(["INVOICE", "STRIPE_LINK", "FOUNDING_3_SPECIAL"]).default("INVOICE"),
  notes: z.string().trim().max(800).default(""),
});

function resolveStripeLink(packageName: string): string | null {
  const lower = packageName.toLowerCase();
  if (lower.includes("community")) return process.env.STRIPE_LINK_COMMUNITY?.trim() || null;
  if (lower.includes("supporter")) return process.env.STRIPE_LINK_SUPPORTER?.trim() || null;
  if (lower.includes("champion")) return process.env.STRIPE_LINK_CHAMPION?.trim() || null;
  if (lower.includes("takeover")) return process.env.STRIPE_LINK_TAKEOVER?.trim() || null;
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = invoiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invoice request" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceCode = `SP-INV-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const invoice = await prisma.invoiceRequest.create({
      data: {
        referenceCode,
        businessName: d.businessName,
        contactName: d.contactName,
        contactEmail: d.contactEmail,
        phone: d.phone,
        cityName: d.cityName,
        packageName: d.packageName,
        billingCycle: d.billingCycle,
        amountLabel: d.amountLabel,
        paymentMethod: d.paymentMethod,
        notes: d.notes,
        status: "PENDING",
      },
    });

    await notifyNewSponsorInquiry({
      id: invoice.id,
      name: `${d.businessName} [${referenceCode}]`,
      category: d.paymentMethod,
      tier: `${d.packageName} (${d.billingCycle} • ${d.amountLabel})`,
      contactEmail: d.contactEmail,
      address: d.phone ? `Phone: ${d.phone}` : "",
      websiteUrl: "",
      description: `Contact: ${d.contactName}\nPayment Option: ${d.paymentMethod}\nNotes: ${
        d.notes || "Direct checkout / invoice requested from /about#invest."
      }`,
      city: { name: d.cityName },
    });

    const stripeCheckoutUrl =
      d.paymentMethod === "STRIPE_LINK" ? resolveStripeLink(d.packageName) : null;

    return NextResponse.json(
      {
        invoice,
        referenceCode,
        stripeCheckoutUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/sponsors/invoice error:", err);
    return NextResponse.json({ error: "Failed to create invoice request" }, { status: 500 });
  }
}
