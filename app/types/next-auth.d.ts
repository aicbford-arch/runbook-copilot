import NextAuth, { type DefaultSession } from "next-auth";
import { type JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user?: DefaultSession["user"] & {
      id?: string | null;
      teamId?: string | null;
    };
  }

  interface User {
    teamId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    teamId?: string | null;
  }
}
