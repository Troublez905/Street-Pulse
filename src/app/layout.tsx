import type { Metadata } from "next";
import { Bungee, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/prisma";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const bungee = Bungee({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bungee",
});

export const metadata: Metadata = {
  title: "Street Pulse — The Urban Street Art Social Site",
  description:
    "Discover, map, rate, and celebrate street art, graffiti murals, street photography, Wall Rank leaderboards, and Artist Release Nights across Hamilton, Toronto, and Niagara Falls.",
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
    <html lang="en" className={`${spaceGrotesk.variable} ${bungee.variable}`}>
      <body className="antialiased selection:bg-[#FF1E8E] selection:text-white">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader cities={cities} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
            <SiteFooter />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
