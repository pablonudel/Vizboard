"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/contexts/language-context"
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Sun, Moon, Settings as SettingsIcon, LogOut, Check, Folder } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

interface UserProps {
  User?: {
    firstName?: string;
    lastName?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function UserMenu({ User }: UserProps) {
  const { setTheme } = useTheme()
  const [showTooltip, setShowTooltip] = useState(false)
  const { t, setLanguage, language } = useLanguage()
  const router = useRouter();

  useEffect(() => {
    if (!User) {
      router.push("/login");
    }
  }, [User, router]);

  if (!User) return null;
  
  const handleLogOut = async () => {
    await signOut({ callbackUrl: "/" });
  }
  
  const inicials = User.firstName?.charAt(0).toUpperCase() + (User.lastName?.charAt(0).toUpperCase() ?? "")

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div
            className="relative flex items-center gap-3 rounded-xl px-4 py-2 shadow-sm border transition-colors duration-150 hover:bg-accent hover:text-accent-foreground cursor-pointer"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            tabIndex={0}
            aria-label={`User: ${User.name}`}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={User.image} alt={User.name} />
              <AvatarFallback className="bg-muted-foreground text-primary-foreground font-bold">
                {inicials}
              </AvatarFallback>
            </Avatar>
            <span className="text-foreground text-base font-bold whitespace-nowrap max-sm:text-sm">
              {t("welcome", { name: User.name?.split(" ")[0] || "User" })}
            </span>
            {/* Tooltip email */}
            {showTooltip && (
              <div className="absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 rounded bg-popover px-3 py-1 text-xs text-popover-foreground shadow-lg border border-border whitespace-nowrap pointer-events-none select-none">
                {User.email}
              </div>
            )}
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-medium leading-none flex items-center gap-2">{User.name}<Badge variant="secondary">Free</Badge></span>
              <span className="text-xs leading-none text-neutral-400">{User.email}</span>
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
          <DropdownMenuItem className="hover:bg-accent hover:text-accent-foreground text-red-400" onClick={handleLogOut}>
            <div className="flex items-center w-full">
              <LogOut className="mr-2 h-4 w-4" />
              {t('logout_button')}
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  )
}