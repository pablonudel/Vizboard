"use client";
import { TopNav } from "./top-nav";
import { useSession } from "next-auth/react";

export default function ClientTopNavWrapper() {
  const { data: session, status } = useSession();
  if (status === "loading") return null;
  if (status !== "authenticated" || !session?.user) {
    return (
      <div className="flex justify-end p-4 gap-2">
        <a href="/login" className="btn btn-primary">Login</a>
        <a href="/signup" className="btn btn-secondary">Register</a>
      </div>
    );
  }
  return <TopNav user={{
    name: session.user.name || session.user.firstName || "User",
    email: session.user.email || "",
    avatar: session.user.image || "https://github.com/shadcn.png"
  }} />;
} 