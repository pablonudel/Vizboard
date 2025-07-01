"use client"

import { LogIn, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import { UserMenu } from "@/components/userMenu"
import { useSession } from "next-auth/react";

export function NavBar() {
  const { data: session, status } = useSession();
  const { t } = useLanguage()

  return (
    <>
      <nav
        className="fixed top-0 left-0 w-full h-16 flex items-center justify-between px-4 bg-background border-b border-border z-[9999]"
        aria-label="Main navigation"
      >
        {/* Left: Vizboard text placeholder for logo */}
        <div className="flex items-center gap-2 relative" style={{ minWidth: 0 }}>
          <span className="text-base font-bold text-primary tracking-wide select-none">Vizboard</span>
        </div>
        {/* Right: User and actions */}
        <div className="flex items-center gap-4 text-foreground">
          {status === "loading" ? (
            <div>Loading...</div>) :
            status === "authenticated" && session.user ? (
              <UserMenu User={session.user} />
            ) : 
            (
              <div className="flex items-center gap-4">
              <Button asChild variant="ghost" size="lg" className="flex items-center gap-2 px-5 py-2 text-base font-semibold">
                <a href="/login">
                  <LogIn className="w-5 h-5" />
                  {t('login')}
                </a>
              </Button>
              <Button asChild variant="ghost" size="lg" className="flex items-center gap-2 px-5 py-2 text-base font-semibold">
                <a href="/signup">
                  <UserPlus className="w-5 h-5" />
                  {t('register')}
                </a>
              </Button>
            </div>
            )}
        </div>
      </nav>
    </>
  )
}