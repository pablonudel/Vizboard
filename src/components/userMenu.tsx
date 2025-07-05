"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOut } from "next-auth/react"
import { useLanguage } from "@/contexts/language-context"
import { useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Settings as SettingsIcon, LogOut, Check, Folder } from "lucide-react"
// import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import { ModeToggle } from "@/components/modetoggle"

interface UserProps {
	User?: {
		firstName?: string
		lastName?: string
		name?: string | null
		email?: string | null
		image?: string | null
	}
}

export function UserMenu({ User }: UserProps) {
	// const { setTheme } = useTheme()
	const { t, setLanguage, language } = useLanguage()
	const router = useRouter()

	useEffect(() => {
		if (!User) {
			router.push("/login")
		}
	}, [User, router])

	if (!User) return null

	const handleLogOut = async () => {
		await signOut({ callbackUrl: "/" })
	}

	const inicials =
		User.firstName?.charAt(0).toUpperCase() +
		(User.lastName?.charAt(0).toUpperCase() ?? "")

	return (
		<DropdownMenu>
			<div className='relative flex items-center gap-3 px-4 py-2 transition-colors duration-150 hover:bg-accent/5'>
				<DropdownMenuTrigger asChild>
					<div
						tabIndex={0}
						aria-label={`User: ${User.name}`}
						className='flex items-center gap-3 cursor-pointer focus:outline-none mr-3'>
						<Avatar className='h-8 w-8'>
							<AvatarImage src={User.image} alt={User.name} />
							<AvatarFallback className='bg-muted-foreground text-primary-foreground font-bold'>
								{inicials}
							</AvatarFallback>
						</Avatar>
						<span className='text-foreground text-base font-bold whitespace-nowrap'>
							{t("welcome", { name: User.name?.split(" ")[0] || "User" })}
						</span>
					</div>
				</DropdownMenuTrigger>
				<ModeToggle />
			</div>
			<DropdownMenuContent
				align='start'
				side='bottom'
				sideOffset={18}
				className='w-58 bg-background/90 backdrop-blur-sm'>
				<DropdownMenuLabel className='font-normal'>
					<div className='flex flex-col space-y-1'>
						<span className='text-sm font-medium leading-none flex items-center gap-2'>
							{User.name}
							<Badge variant='secondary'>Free</Badge>
						</span>
						<span className='text-xs leading-none text-neutral-400'>
							{User.email}
						</span>
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					asChild>
					<a href='/projects' className='flex items-center w-full'>
						<Folder className='mr-2 h-4 w-4' />
						{t("projects")}
					</a>
				</DropdownMenuItem>
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					asChild>
					<a href='/settings' className='flex items-center w-full'>
						<SettingsIcon className='mr-2 h-4 w-4' />
						{t("settings")}
					</a>
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				{/* <DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={() => setTheme("light")}>
					<div className='flex items-center w-full'>
						<Sun className='mr-2 h-4 w-4' />
						{t("light_mode")}
					</div>
				</DropdownMenuItem>
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={() => setTheme("dark")}>
					<div className='flex items-center w-full'>
						<Moon className='mr-2 h-4 w-4' />
						{t("dark_mode")}
					</div>
				</DropdownMenuItem>
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={() => setTheme("system")}>
					<div className='flex items-center w-full'>
						<SettingsIcon className='mr-2 h-4 w-4' />
						{t("system_theme")}
					</div>
				</DropdownMenuItem>
				<DropdownMenuSeparator /> */}
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={() => setLanguage("en")}>
					<Badge variant='border'>EN</Badge>
					<div className='flex items-center w-full'>
						English
						{language === "en" && <Check className='ml-auto h-4 w-4' />}
					</div>
				</DropdownMenuItem>
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={() => setLanguage("fr")}>
					<Badge variant='border'>FR</Badge>
					<div className='flex items-center w-full'>
						Français
						{language === "fr" && <Check className='ml-auto h-4 w-4' />}
					</div>
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					className='hover:bg-accent hover:text-accent-foreground'
					onClick={handleLogOut}>
					<div className='flex items-center w-full'>
						<LogOut className='mr-2 h-4 w-4' />
						{t("logout_button")}
					</div>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
