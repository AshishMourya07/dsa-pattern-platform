import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

export function githubOAuthConfigured() {
  return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET && process.env.NEXTAUTH_SECRET);
}

export function getAuthOptions(): NextAuthOptions {
  const providers = githubOAuthConfigured() ? [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: { params: { scope: "read:user user:email repo" } },
    }),
  ] : [];

  return {
    providers,
    session: { strategy: "jwt" },
    callbacks: {
      jwt({ token, account }) {
        if (account?.provider === "github") token.githubAccessToken = account.access_token;
        return token;
      },
    },
  };
}
