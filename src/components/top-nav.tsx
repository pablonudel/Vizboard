"use client"

import { useState, useEffect } from "react"
import { Moon, Sun, User, Settings as SettingsIcon, LogOut, LayoutDashboard, Info, Check, Folder } from "lucide-react"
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
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { Loading } from "@/components/ui/loading"

interface TopNavProps {
  user: {
    name: string
    email: string
    avatar: string
  }
}

export function TopNav({ user }: TopNavProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)
  const { t, setLanguage, language } = useLanguage()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Handler pour reset body styles si un dialog Radix UI laisse un lock
    function handleDialogClose() {
      document.body.style.overflow = '';
      document.body.style.pointerEvents = '';
      // Supprime tout overlay Radix UI persistant
      const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
      overlays.forEach(overlay => overlay.parentNode?.removeChild(overlay));
    }

    // Écoute la fermeture de tous les dialogs Radix UI
    document.addEventListener('dialogClose', handleDialogClose);

    // Patch : écoute aussi les clicks sur les overlays Radix UI
    const observer = new MutationObserver(() => {
      const openDialogs = document.querySelectorAll('[data-state="open"][data-radix-dialog-content]');
      if (openDialogs.length === 0) {
        handleDialogClose();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('dialogClose', handleDialogClose);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <nav
        className="fixed top-2 right-0 w-fit h-16 flex items-center justify-end px-4 animate-fade-in z-50"
        style={{ animation: 'fadeIn 0.7s' }}
        aria-label="Main navigation"
      >
        {/* Utilisateur à droite */}
        <div className="flex items-center gap-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Info className="h-4 w-4" />
                <span className="sr-only">Info</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>About Dashboard</DialogTitle>
                <DialogDescription>
                  This dashboard provides a comprehensive view of your
                  data visualizations and analytics.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Features</h4>
                  <p className="text-sm text-muted-foreground">
                    • Create and manage visualizations
                    <br />
                    • Drag and drop interface
                    <br />
                    • Multiple chart types
                    <br />
                    • Real-time updates
                    <br />• Customizable layouts
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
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
        </div>
      </nav>
      {/* Animation CSS */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  )
} 