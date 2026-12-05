import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Chakra_Petch, Permanent_Marker, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/prisma";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const permanentMarker = Permanent_Marker({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-graffiti",
});

const chakraPetch = Chakra_Petch({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-street",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://streetpulse-sooty.vercel.app"),
  title: "Street Pulse — Where the Streets Come Alive",
  description:
    "Discover, map, rate, and celebrate street art, graffiti murals, street photography, WallRanks leaderboards, and Artist Release Nights across Hamilton, Toronto, and Niagara Falls.",
  openGraph: {
    title: "Street Pulse — Where the Streets Come Alive",
    description:
      "Interactive dark-mode city wall maps, 1 to 5 star critiques, Weekly/Monthly/Yearly WallRanks, and local Artist Release Nights across Hamilton, Toronto, and Niagara Falls.",
    url: "/",
    siteName: "Street Pulse",
    type: "website",
    images: [
      {
        url: "/brand/ui/og-street-pulse.png",
        width: 1200,
        height: 630,
        alt: "Street Pulse — Where the Streets Come Alive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Street Pulse — Where the Streets Come Alive",
    description:
      "Discover, map, rate, and celebrate urban art across Hamilton, Toronto, and Niagara Falls.",
    images: ["/brand/ui/og-street-pulse.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cities = await prisma.city
    .findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, slug: true, name: true },
    })
    .catch(() => []);

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${permanentMarker.variable} ${chakraPetch.variable}`}
    >
      <body className="antialiased selection:bg-[#FF008C] selection:text-white">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader cities={cities} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
            <SiteFooter />
          </div>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
