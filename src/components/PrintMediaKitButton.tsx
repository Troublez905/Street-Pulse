"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";

export function PrintMediaKitButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="print-hide flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => window.print()}
        className="pulse-btn-pink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-street text-xs font-extrabold uppercase tracking-wider"
      >
        <Printer className="h-3.5 w-3.5" />
        Print / Save as PDF
      </button>
      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#2B2B38] bg-[#12121A] px-3.5 py-2 font-street text-xs font-bold uppercase tracking-wider text-zinc-200 transition hover:border-[#00E5FF] hover:text-[#4DF0FF]"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied Link" : "Copy Media Kit Link"}
      </button>
    </div>
  );
}
