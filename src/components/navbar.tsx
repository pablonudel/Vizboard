"use client"

import { LogIn, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import { UserMenu } from "@/components/userMenu"
import { useSession } from "next-auth/react"

export function NavBar() {
	const { data: session, status } = useSession()
	const { t } = useLanguage()

	return (
		<>
			<nav
				className='fixed top-0 left-0 w-full h-20 flex items-center justify-between px-4 md:px-8 bg-black/50 backdrop-blur-xl border-b border-border z-10 '
				aria-label='Main navigation'>
				{/* Left: Vizboard text placeholder for logo */}
				<div
					className='flex items-center gap-2 relative'
					style={{ minWidth: 0 }}>
					<span className='text-base font-bold text-primary tracking-wide select-none'>
						Vizboard
					</span>
				</div>
				{/* Right: User and actions */}
				<UserMenu User={session.user} Status={status} />
			</nav>
		</>
	)
}
