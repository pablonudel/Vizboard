"use client";
import { NavBar } from "./navbar";
import { useSession } from "next-auth/react";

export default function ClientTopNavWrapper({ showSidebarTrigger = false }: { showSidebarTrigger?: boolean } = {}) {
  const { data: session, status } = useSession();
  if (status === "loading") return null;
  return (
    <NavBar
      user={
        status === "authenticated" && session?.user
          ? {
              name: session.user.name || session.user.firstName || "User",
              email: session.user.email || "",
              avatar: session.user.image || "https://github.com/shadcn.png"
            }
          : null
      }
      showSidebarTrigger={showSidebarTrigger}
    />
  );
} 