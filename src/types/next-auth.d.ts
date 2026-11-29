import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      handle: string;
      role: string;
      onboarded: boolean;
      homeCityId: string | null;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    handle?: string;
    role?: string;
    onboarded?: boolean;
    homeCityId?: string | null;
  }
}
