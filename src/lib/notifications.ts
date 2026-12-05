interface SponsorInquiryPayload {
  id: string;
  name: string;
  category: string;
  tier: string;
  contactEmail: string;
  address: string;
  websiteUrl: string;
  description: string;
  city: {
    name: string;
  };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Sends a live sponsor application alert via Resend REST API when RESEND_API_KEY is configured.
 * Never throws so database inquiries succeed cleanly even if email delivery is not configured yet.
 */
export async function notifyNewSponsorInquiry(
  sponsor: SponsorInquiryPayload
): Promise<{ sent: boolean; provider: "resend" | "none" }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, provider: "none" };
  }

  const toEmail = process.env.SPONSOR_NOTIFY_EMAIL?.trim() || "troublegolden905@gmail.com";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "Street Pulse <onboarding@resend.dev>";

  const subject = `[Street Pulse] New Sponsor Inquiry: ${sponsor.name} (${sponsor.tier})`;
  const plainText = [
    `New Street Pulse sponsor application submitted:`,
    ``,
    `Business: ${sponsor.name}`,
    `City: ${sponsor.city.name}`,
    `Category: ${sponsor.category}`,
    `Requested Tier: ${sponsor.tier}`,
    `Contact Email: ${sponsor.contactEmail}`,
    `Address: ${sponsor.address || "Not provided"}`,
    `Website: ${sponsor.websiteUrl || "Not provided"}`,
    ``,
    `Offer / Notes:`,
    sponsor.description,
    ``,
    `Review & approve in Admin: https://streetpulse-sooty.vercel.app/admin`,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,sans-serif;background:#0d0d10;color:#f5f5f5;padding:24px;border-radius:12px;">
      <h2 style="color:#ffe600;margin:0 0 12px;">New Street Pulse Sponsor Inquiry</h2>
      <p style="margin:4px 0;"><strong>Business:</strong> ${escapeHtml(sponsor.name)}</p>
      <p style="margin:4px 0;"><strong>City:</strong> ${escapeHtml(sponsor.city.name)}</p>
      <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(sponsor.category)}</p>
      <p style="margin:4px 0;"><strong>Requested Tier:</strong> ${escapeHtml(sponsor.tier)}</p>
      <p style="margin:4px 0;"><strong>Contact Email:</strong> ${escapeHtml(sponsor.contactEmail)}</p>
      <p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(sponsor.address || "Not provided")}</p>
      <p style="margin:4px 0;"><strong>Website:</strong> ${escapeHtml(sponsor.websiteUrl || "Not provided")}</p>
      <div style="margin:16px 0;padding:12px;background:#14141a;border:1px solid #2b2b38;border-radius:8px;">
        <strong>Details:</strong><br/>${escapeHtml(sponsor.description)}
      </div>
      <a href="https://streetpulse-sooty.vercel.app/admin" style="display:inline-block;padding:10px 16px;background:#ff008c;color:#ffffff;font-weight:700;text-decoration:none;border-radius:8px;">Open Admin Console</a>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: sponsor.contactEmail,
        subject,
        text: plainText,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.error("Resend sponsor alert returned status:", res.status);
      return { sent: false, provider: "resend" };
    }
    return { sent: true, provider: "resend" };
  } catch (err) {
    console.error("notifyNewSponsorInquiry error:", err);
    return { sent: false, provider: "resend" };
  }
}
