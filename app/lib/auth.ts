import type { NextAuthOptions } from "next-auth";
import Auth0Provider from "next-auth/providers/auth0";

const teamClaim =
  process.env.AUTH0_TEAM_ID_NAMESPACE ?? "https://runbookcopilot.ai/team_id";

export const authOptions: NextAuthOptions = {
  providers: [
    Auth0Provider({
      clientId: process.env.AUTH0_CLIENT_ID ?? "placeholder-client-id",
      clientSecret:
        process.env.AUTH0_CLIENT_SECRET ?? "placeholder-client-secret",
      issuer: process.env.AUTH0_ISSUER ?? "https://placeholder.auth0.com",
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, profile }) {
      if (profile) {
        // Pull team_id from Auth0 custom claim or fallback
        const profileRecord = profile as Record<string, unknown>;
        const claimedTeamId =
          profileRecord[teamClaim] ??
          (profileRecord["team_id"] as string | undefined) ??
          token.teamId ??
          "team-demo";

        token.teamId =
          typeof claimedTeamId === "string" ? claimedTeamId : "team-demo";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.sub ?? undefined;
        (session.user as { teamId?: string }).teamId =
          (token.teamId as string) ?? "team-demo";
      }
      return session;
    },
  },
  pages: {
    signIn: "/api/auth/signin",
  },
};
