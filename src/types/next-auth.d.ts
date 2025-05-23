import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user?: {
      id?: string;
      firstName?: string;
      lastName?: string;
      name?: string | null;
      email?: string | null;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string | null;
    email?: string | null;
    password?: string | null;
  }
}