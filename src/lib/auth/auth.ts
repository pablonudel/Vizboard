import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import type { Account, Profile, Session, User } from "next-auth";
import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import prisma from "../db/prisma";
import { userSchema } from "./userSchema";

// --- Utilities ---
const ERROR_INVALID_CREDENTIALS = "Invalid email or password.";
const ERROR_OAUTH_ONLY = "This email is registered with Google or GitHub. Please try signing in with them.";

// Extract OAuth profile names
function getOAuthNames(account: Account, profile: Profile) {
  let firstName = "New";
  let lastName = "User";
  if (account.provider === "google") {
    const googleProfile = profile as { given_name?: string; family_name?: string };
    firstName = googleProfile.given_name || firstName;
    lastName = googleProfile.family_name || lastName;
  } else if (account.provider === "github") {
    const githubProfile = profile as { name?: string };
    const profileName = githubProfile.name || "";
    const nameParts = profileName.split(" ");
    firstName = nameParts[0] || firstName;
    lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : lastName;
  }
  return { firstName, lastName, fullName: `${firstName} ${lastName}` };
}

// --- Validation of environment variables ---
if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) {
  throw new Error("Missing environment variables for Google OAuth");
}
if (!process.env.AUTH_GITHUB_ID || !process.env.AUTH_GITHUB_SECRET) {
  throw new Error("Missing environment variables for Github OAuth");
}

const adapter = PrismaAdapter(prisma);

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: process.env.NODE_ENV !== "production",
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const validatedCredentials = userSchema.parse(credentials);
        const inputEmail = validatedCredentials.email.toLowerCase();
        const inputPassword = validatedCredentials.password;

        const user = await prisma.user.findUnique({
          where: { email: inputEmail },
        });

        if (!user) {
          if (process.env.NODE_ENV !== "production") {
            console.error("Login with credentials failed: User not found with email:", inputEmail);
          }
          throw new Error(ERROR_INVALID_CREDENTIALS);
        }

        if (!user.password) {
          if (process.env.NODE_ENV !== "production") {
            console.error("Login with credentials failed: User found but no password (email:", inputEmail, "). Suggest login with OAuth.");
          }
          throw new Error(ERROR_OAUTH_ONLY);
        }

        const passwordsMatch = await bcrypt.compare(inputPassword, user.password);
        if (passwordsMatch) {
          if (process.env.NODE_ENV !== "production") {
            console.log("Login with credentials successful for the user:", user.email);
          }
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            firstName: user.firstName ?? "",
            lastName: user.lastName ?? "",
          };
        } else {
          if (process.env.NODE_ENV !== "production") {
            console.error("Login with Credentials Failed: Incorrect password for the user:", user.email);
          }
          throw new Error(ERROR_INVALID_CREDENTIALS);
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({
      user,
      account,
      profile,
    }: {
      user: User;
      account?: Account | null;
      profile?: Profile;
    }) {
      if (account?.provider === "google" || account?.provider === "github") {
        const { firstName, lastName, fullName } = getOAuthNames(account, profile!);
  
        if (!user.email) {
          if (process.env.NODE_ENV !== "production") {
            console.error("OAuth user signed in without an email. Cannot process names and link account.");
          }
          return false;
        }
  
        user.firstName = firstName;
        user.lastName = lastName;
        user.name = fullName;
        user.password = null;
  
        if (process.env.NODE_ENV !== "production") {
          console.log("DEBUG: signIn callback (OAuth): Allow the adapter to continue with user data:", user.email);
        }
        return true;
      }
      return true;
    },
  
    async jwt({
      token,
      user,
      account,
    }: {
      token: JWT;
      user?: User;
      account?: Account | null;
    }) {
      console.log("JWT callback", { token, user, account });
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.sub = user.id;
      } else if (token.id) {
        const dbUser = await prisma.user.findUnique({ where: { id: token.id as string } });
        if (!dbUser) {
          return null;
        }
      }
      if (account?.provider === "credentials") {
        token.credentials = true;
      }
      return token;
    },
  
    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
    }) {
      console.log("SESSION callback", { session, token });
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string | undefined;
        session.user.name = token.name as string | undefined;
        session.user.firstName = token.firstName as string | undefined;
        session.user.lastName = token.lastName as string | undefined;
      }
      return session;
    },

    async redirect() {
      return "http://localhost:3000/projects";
    },
  },
});
