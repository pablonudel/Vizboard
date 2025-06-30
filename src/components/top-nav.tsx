"use client"

import { useState, useEffect } from "react"
import { Moon, Sun, User, Settings as SettingsIcon, LogOut, LayoutDashboard, Info, Check, Folder, LogIn, UserPlus } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { useLanguage } from "@/contexts/language-context"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { signOut } from "next-auth/react"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { Loading } from "@/components/ui/loading"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { motion } from "framer-motion"
import { useSidebar } from "@/components/ui/sidebar"

interface TopNavProps {
  user: {
    name: string
    email: string
    avatar: string
  } | null
  showSidebarTrigger?: boolean
}

export function TopNav({ user, showSidebarTrigger }: TopNavProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)
  const { t, setLanguage, language } = useLanguage()
  const router = useRouter()

  // Only call useSidebar if showSidebarTrigger is true
  let sidebarState: "expanded" | "collapsed" = "collapsed";
  if (showSidebarTrigger) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    sidebarState = useSidebar().state;
  }

  // Sidebar widths
  const SIDEBAR_WIDTH = 256; // 16rem
  const SIDEBAR_WIDTH_ICON = 48; // 3rem
  const BUTTON_OFFSET_EXPANDED = 8; // px, space between sidebar and button when expanded
  const BUTTON_OFFSET_COLLAPSED = 32; // px, more space when collapsed so it's not over Vizboard

  // Calculate x offset for the button
  const x = showSidebarTrigger
    ? sidebarState === "expanded"
      ? SIDEBAR_WIDTH + BUTTON_OFFSET_EXPANDED
      : SIDEBAR_WIDTH_ICON + BUTTON_OFFSET_COLLAPSED
    : 0;

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <>
      <nav
        className="fixed top-0 left-0 w-full h-16 flex items-center justify-between px-4 bg-background border-b border-border z-[9999]"
        aria-label="Main navigation"
      >
        {/* Left: Vizboard text placeholder for logo */}
        <div className="flex items-center gap-2 relative" style={{ minWidth: 0 }}>
          <span className="text-base font-bold text-primary tracking-wide select-none">Vizboard</span>
          {showSidebarTrigger && (
            <motion.div
              initial={false}
              animate={{ x }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
              className="absolute top-1/2 -translate-y-1/2 left-0"
              style={{ zIndex: 10 }}
            >
              <SidebarTrigger className="ml-2" />
            </motion.div>
          )}
        </div>
        {/* Right: User and actions */}
        <div className="flex items-center gap-4 text-foreground">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div
                  className="relative flex items-center gap-3 rounded-xl px-4 py-2 shadow-sm border transition-colors duration-150 hover:bg-accent hover:text-accent-foreground cursor-pointer"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}
                  tabIndex={0}
                  aria-label={`User: ${user.name}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-muted-foreground text-primary-foreground font-bold">
                      {user.name ? user.name.slice(0, 2).toUpperCase() : "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-foreground text-base font-bold whitespace-nowrap max-sm:text-sm">
                    {t("welcome", { name: user.name?.split(" ")[0] || "User" })}
                  </span>
                  {/* Tooltip email */}
                  {showTooltip && (
                    <div className="absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 rounded bg-popover px-3 py-1 text-xs text-popover-foreground shadow-lg border border-border whitespace-nowrap pointer-events-none select-none">
                      {user.email}
                    </div>
                  )}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <span className="text-sm font-medium leading-none flex items-center gap-2">{user.name}<Badge variant="secondary">Free</Badge></span>
                    <span className="text-xs leading-none text-neutral-400">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" asChild>
                  <a href="/projects" className="flex items-center w-full">
                    <Folder className="mr-2 h-4 w-4" />
                    {t('projects')}
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" asChild>
                  <a href="/settings" className="flex items-center w-full">
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    {t('settings')}
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {mounted && (
                  <>
                    <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" onClick={() => setTheme("light")}> 
                      <div className="flex items-center w-full">
                        <Sun className="mr-2 h-4 w-4" />
                        {t('light_mode')}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" onClick={() => setTheme("dark")}> 
                      <div className="flex items-center w-full">
                        <Moon className="mr-2 h-4 w-4" />
                        {t('dark_mode')}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" onClick={() => setTheme("system")}> 
                      <div className="flex items-center w-full">
                        <SettingsIcon className="mr-2 h-4 w-4" />
                        {t('system_theme')}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" onClick={() => setLanguage('en')}> 
                      <div className="flex items-center w-full">
                        English
                        {language === 'en' && <Check className="ml-auto h-4 w-4" />}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground" onClick={() => setLanguage('fr')}> 
                      <div className="flex items-center w-full">
                        Français
                        {language === 'fr' && <Check className="ml-auto h-4 w-4" />}
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground text-red-400" onClick={() => signOut({ callbackUrl: "/" })}>
                  <div className="flex items-center w-full">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('logout_button')}
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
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