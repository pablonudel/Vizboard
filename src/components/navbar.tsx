"use client"

import { useSession } from "next-auth/react";
import Link from "next/link";
import { ModeToggle } from "./modetoggle";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { UserMenu } from "./userMenu";
import { LogIn, UserPlus } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

export function Navbar() {
  const { data: session, status } = useSession();
  const { t } = useLanguage();

  return (
    <nav className="flex p-6 justify-between items-center gap-6">
      <Link href={"/"}>Vizboard</Link>
      { status === "loading" ? (
        <div className="flex gap-3">
          <Skeleton className="w-[200px] h-[54px] rounded-md"/>
          <Skeleton className="w-[54px] h-[54px] rounded-md"/>
        </div>
      ) : status === "authenticated" && session.user ? (
        <UserMenu User={session.user}/>
      ) : (
        <div className="flex gap-3 items-center p-2">
          <Button className="flex items-center gap-2 px-5 py-2 text-base font-semibold shadow-md" size="lg">
            <LogIn className="w-5 h-5" />
            <Link href="/login" className="focus:outline-none">{t('login')}</Link>
          </Button>
          <span className="mx-1 text-muted-foreground">{t('or')}</span>
          <Button variant="outline" className="flex items-center gap-2 px-5 py-2 text-base font-semibold border-primary hover:bg-primary/10 transition-colors" size="lg">
            <UserPlus className="w-5 h-5" />
            <Link href="/signup" className="focus:outline-none">{t('create_account')}</Link>
          </Button>
          <ModeToggle/>
        </div>
      )}
    </nav>
  )
}