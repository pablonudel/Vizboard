"use client"
import { UserMenu } from "@/components/userMenu"
import { useSession } from "next-auth/react"
import { VizboardLogo } from "../../public/vizboard-logo"
import Link from "next/link"

export function NavBar() {
	const { data: session, status } = useSession()

	return (
		<>
			<nav
				className='fixed top-0 left-0 w-full h-20 flex items-center justify-between px-4 md:px-8 bg-background/50 backdrop-blur-xl border-b border-border z-50 '
				aria-label='Main navigation'>
				{/* Left: Vizboard text placeholder for logo */}
				{/* <div
					className='flex items-center gap-2 relative'
					style={{ minWidth: 0 }}>
					<span className='text-base font-bold text-primary tracking-wide select-none'>
						Vizboard
					</span>
				</div> */}
				<div className='h-16 flex items-center'>
					<Link href='/'>
						<span style={{ display: "block", height: "auto", width: 170 }}>
							<VizboardLogo />
						</span>
					</Link>
				</div>
				{/* Right: User and actions */}
				<UserMenu User={session?.user} Status={status} />
			</nav>
		</>
	)
}
