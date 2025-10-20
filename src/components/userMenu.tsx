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
import { Badge } from "@/components/ui/badge"
import { Settings as SettingsIcon, LogOut, Check, Folder } from "lucide-react"
import { ModeToggle } from "@/components/modetoggle"
import { Button } from "@/components/ui/button"
import { LogIn, UserPlus } from "lucide-react"
import { useState } from "react"

interface UserProps {
	User?: {
		firstName?: string
		lastName?: string
		name?: string | null
		email?: string | null
		image?: string | null
	}
	Status?: string
}

export function UserMenu({ User, Status }: UserProps) {
	const { t, setLanguage, language } = useLanguage()
	const [open, setOpen] = useState(false)

	const handleLogOut = async () => {
		await signOut({ callbackUrl: "/" })
	}

	const inicials =
		User &&
		`${User.firstName?.charAt(0).toUpperCase() || ""}${
			User.lastName?.charAt(0).toUpperCase() || ""
		}`

	return (
		<>
			{Status === "loading" ? (
				<div>Loading...</div>
			) : Status === "authenticated" && User ? (
				<DropdownMenu open={open} onOpenChange={setOpen}>
					<div className='relative flex items-center gap-3 transition-colors duration-150 hover:bg-accent/5'>
						<DropdownMenuTrigger asChild>
							<div
								tabIndex={0}
								role='button'
								aria-label={`Abrir menú de usuario para ${User.name}`}
								aria-haspopup='menu'
								aria-expanded={open}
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
						className='w-58'>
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
								<Folder className='mr-2 h-4 w-4' aria-hidden='true' />
								{t("projects")}
							</a>
						</DropdownMenuItem>
						<DropdownMenuItem
							className='hover:bg-accent hover:text-accent-foreground'
							asChild>
							<a href='/settings' className='flex items-center w-full'>
								<SettingsIcon className='mr-2 h-4 w-4' aria-hidden='true' />
								{t("settings")}
							</a>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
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
								<LogOut className='mr-2 h-4 w-4' aria-hidden='true' />
								{t("logout_button")}
							</div>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			) : (
				<div className='flex items-center gap-4'>
					<Button
						asChild
						variant='ghost'
						size='lg'
						className='flex items-center gap-2 px-5 py-2 text-base font-semibold'>
						<a href='/login'>
							<LogIn className='w-5 h-5' />
							{t("login")}
						</a>
					</Button>
					<Button
						asChild
						variant='ghost'
						size='lg'
						className='flex items-center gap-2 px-5 py-2 text-base font-semibold'>
						<a href='/signup'>
							<UserPlus className='w-5 h-5' />
							{t("register")}
						</a>
					</Button>
					<ModeToggle />
				</div>
			)}
		</>
	)
}
