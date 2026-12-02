import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

function slugifyHandle(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  return cleaned || "street_member";
}

async function generateUniqueHandle(base: string): Promise<string> {
  const seed = slugifyHandle(base);
  let candidate = seed;
  let suffix = 1;
  while (await prisma.user.findUnique({ where: { handle: candidate }, select: { id: true } })) {
    candidate = `${seed.slice(0, 16)}_${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export const isGoogleAuthConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const isDemoAuthEnabled = process.env.ENABLE_DEMO_AUTH !== "false";

const providers: NextAuthOptions["providers"] = [];

if (isGoogleAuthConfigured) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  );
}

if (isDemoAuthEnabled) {
  providers.push(
    CredentialsProvider({
      id: "demo",
      name: "Demo Account",
      credentials: {
        email: { label: "Email", type: "email" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email.trim().toLowerCase() },
        });
        if (!user) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.displayName,
          image: user.avatarUrl,
        };
      },
    })
  );
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase();
        const existing = await prisma.user.findUnique({ where: { email } });
        if (!existing) {
          const handle = await generateUniqueHandle(
            user.name || email.split("@")[0] || "street_member"
          );
          await prisma.user.create({
            data: {
              email,
              googleId: account.providerAccountId,
              handle,
              displayName: user.name || handle,
              avatarUrl: user.image || "/seed/avatar-default.svg",
              role: "REVIEWER",
              onboarded: false,
            },
          });
        } else if (!existing.googleId && account.providerAccountId) {
          await prisma.user.update({
            where: { id: existing.id },
            data: {
              googleId: account.providerAccountId,
              avatarUrl:
                existing.avatarUrl === "/seed/avatar-default.svg" && user.image
                  ? user.image
                  : existing.avatarUrl,
            },
          });
        }
        void profile;
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      const email = (user?.email || token.email)?.toLowerCase();
      if (email && (user || trigger === "update" || !token.userId)) {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            handle: true,
            displayName: true,
            role: true,
            onboarded: true,
            avatarUrl: true,
            homeCityId: true,
          },
        });
        if (dbUser) {
          token.userId = dbUser.id;
          token.handle = dbUser.handle;
          token.name = dbUser.displayName;
          token.role = dbUser.role;
          token.onboarded = dbUser.onboarded;
          token.picture = dbUser.avatarUrl.startsWith("data:")
            ? `/api/avatar/${dbUser.id}`
            : dbUser.avatarUrl;
          token.homeCityId = dbUser.homeCityId;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId;
        session.user.handle = token.handle ?? "";
        session.user.role = token.role ?? "REVIEWER";
        session.user.onboarded = Boolean(token.onboarded);
        session.user.homeCityId = token.homeCityId ?? null;
        if (token.picture) session.user.image = token.picture;
        if (token.name) session.user.name = token.name;
      }
      return session;
    },
  },
};

export function getAuthSession() {
  return getServerSession(authOptions);
}
