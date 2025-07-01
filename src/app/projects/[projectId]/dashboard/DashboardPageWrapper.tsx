"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"

const DashboardClient = dynamic(() => import("./pageClient"), { ssr: false })

export default function DashboardPageWrapper({
	projectId,
}: {
	projectId: string
}) {
	return (
		<Suspense fallback={<div>Loading dashboard...</div>}>
			<DashboardClient projectId={projectId} />
		</Suspense>
	)
}
