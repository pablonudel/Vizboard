"use client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { ModeToggle } from "../modetoggle";
import { Button } from "./button";

export const Navbar = () => {
  const { data: session, status } = useSession();
  const handleLogOut = async () => {
    await signOut();
  }
  
  const inicials = session?.user?.firstName?.charAt(0).toUpperCase() + (session?.user?.lastName?.charAt(0).toUpperCase() ?? "")

  return (
    <nav className="flex m-6 justify-end items-center gap-6">
      {status === "authenticated" && session.user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar className="cursor-pointer">
              <AvatarImage src={ session.user.image ?? "" } />
              <AvatarFallback>{inicials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>
              <p className="font-semibold text-sm">{session.user.name}<br /><span className="font-normal text-xs">{session.user.email}</span></p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                Keyboard shortcuts
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>Team</DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>Email</DropdownMenuItem>
                    <DropdownMenuItem>Message</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>More...</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuItem>
                New Team
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>GitHub</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuItem disabled>API</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogOut}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex gap-3 items-center">
          <Button>
            <Link href={"/login"}>Login</Link>
          </Button>
          <div>
          <span>or</span>
          <Button variant={"link"}>
            <Link href={"/signup"} >Create an account</Link>
          </Button>
          </div>
        </div>
      )}
      <ModeToggle/>
    </nav>
  )
}

//   <DropdownMenu>
//   <DropdownMenuTrigger asChild>
//     <Button variant="outline">
//       <Avatar className=" scale-75">
//         <AvatarImage src={ session.user.image ?? "" } />
//         <AvatarFallback>PN</AvatarFallback>
//       </Avatar>
//       {session.user.name}
//     </Button>
//   </DropdownMenuTrigger>
// </DropdownMenu>
  // <div>
    
  //   <Button onClick={handleLogOut} className="cursor-pointer">
  //     Logout
  //   </Button>
  // </div>