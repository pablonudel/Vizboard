"use client";
import { TopNav } from "./top-nav";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

export default function ClientTopNavWrapper() {
  const { data: session, status } = useSession();
  const { t } = useLanguage();
  if (status === "loading") return null;
  if (status !== "authenticated" || !session?.user) {
    return (
      <nav
        className="fixed top-2 right-0 w-fit h-16 flex items-center justify-end px-4 animate-fade-in z-50"
        style={{ animation: 'fadeIn 0.7s' }}
        aria-label="Main navigation"
      >
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="lg" className="flex items-center gap-2 px-5 py-2 text-base font-semibold">
            <Link href="/login">
              <LogIn className="w-5 h-5" />
              {t('login')}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="flex items-center gap-2 px-5 py-2 text-base font-semibold">
            <Link href="/signup">
              <UserPlus className="w-5 h-5" />
              {t('register')}
            </Link>
          </Button>
        </div>
        <style jsx global>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </nav>
    );
  }
  if (session && session.user) {
    return <TopNav user={{
      name: session.user.name || session.user.firstName || "User",
      email: session.user.email || "",
      avatar: session.user.image || "https://github.com/shadcn.png"
    }} />;
  }
} 