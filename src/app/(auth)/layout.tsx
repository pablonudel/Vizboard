import type { Metadata } from "next"
import { ForcedDarkTheme } from "@/components/forced-dark-theme"

export const metadata: Metadata = {
	title: "VizBoard - Authentication",
	description: "Sign in or create an account to access VizBoard",
}

export default function Layout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<ForcedDarkTheme>
			<div className='flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10 bg-background text-foreground'>
				<div className='flex w-full max-w-sm flex-col gap-6'>{children}</div>
			</div>
		</ForcedDarkTheme>
	)
}
