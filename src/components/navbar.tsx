"use client"
import { UserMenu } from "@/components/userMenu"
import type { User } from "@prisma/client"
import Link from "next/link"
import { VizboardLogo } from "../../public/vizboard-logo"

export function NavBar({ user }: { user?: User | null }) {
	return (
		<>
			<nav
				className='fixed top-0 left-0 w-full h-20 flex items-center justify-between px-4 md:px-8 bg-background/50 backdrop-blur-xl border-b border-border z-50 '
				aria-label='Main navigation'>
				<div className='h-16 flex items-center'>
					<Link href='/' aria-label='Go to Main Page'>
						<span style={{ display: "block", height: "auto", width: 170 }}>
							<VizboardLogo />
						</span>
					</Link>
				</div>
				<UserMenu user={user ?? null} />
			</nav>
		</>
	)
}
