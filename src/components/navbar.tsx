"use client"

import { useSession } from "next-auth/react";
import Link from "next/link";
import { ModeToggle } from "./modetoggle";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { UserMenu } from "./userMenu";

export function Navbar() {
  const { data: session, status } = useSession();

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
          <Button>
            <Link href={"/login"}>Login</Link>
          </Button>
          <div>
          <span>or</span>
          <Button variant={"link"}>
            <Link href={"/signup"} >Create an account</Link>
          </Button>
          </div>
          <ModeToggle/>
        </div>
      )}
    </nav>
  )
}