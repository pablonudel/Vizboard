import type { Metadata } from "next"
import { ForcedDarkTheme } from "@/components/forced-dark-theme"

export const metadata: Metadata = {
	title: "VizBoard - Data Visualization Platform",
	description:
		"Create beautiful data visualizations and dashboards with VizBoard",
}

export default function Layout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return <ForcedDarkTheme>{children}</ForcedDarkTheme>
}
