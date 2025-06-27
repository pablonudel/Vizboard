"use client";
import { TopNav } from "./top-nav";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";

export default function ClientTopNavWrapper() {
  const { data: session, status } = useSession();
  if (status === "loading") return null;
  if (status !== "authenticated" || !session?.user) {
    return (
      <div className="flex justify-end p-4 gap-2">
        <Button asChild className="flex items-center gap-2 px-5 py-2 text-base font-semibold shadow-md" size="lg">
          <Link href="/login">
            <LogIn className="w-5 h-5" />
            Login
          </Link>
        </Button>
        <Button asChild variant="outline" className="flex items-center gap-2 px-5 py-2 text-base font-semibold border-primary hover:bg-primary/10 transition-colors" size="lg">
          <Link href="/signup">
            <UserPlus className="w-5 h-5" />
            Register
          </Link>
        </Button>
      </div>
    );
  }
  return <TopNav user={{
    name: session.user.name || session.user.firstName || "User",
    email: session.user.email || "",
    avatar: session.user.image || "https://github.com/shadcn.png"
  }} />;
} 