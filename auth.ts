import "server-only";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

function adminId() {
  const id = process.env.ADMIN_GITHUB_ID?.trim();
  return id && /^[1-9]\d*$/.test(id) ? id : undefined;
}

export function authConfigured() {
  return process.env.VERCEL_ENV !== "preview"
    && Boolean(adminId() && process.env.AUTH_SECRET && process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  pages: { signIn: "/admin/login/", error: "/admin/login/" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  callbacks: {
    signIn({ account }) {
      return authConfigured() && account?.provider === "github"
        && account.providerAccountId === adminId();
    },
    jwt({ token, account }) {
      if (account?.provider === "github") token.githubId = account.providerAccountId;
      return token;
    },
    session({ session, token }) {
      session.user.id = typeof token.githubId === "string" ? token.githubId : "";
      return session;
    },
  },
});

export async function getAdmin() {
  if (!authConfigured()) return null;
  const user = (await auth())?.user;
  return user && user.id === adminId() ? user : null;
}
