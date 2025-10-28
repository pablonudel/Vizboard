"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"
import type { User } from "@prisma/client"

const DashboardClient = dynamic(() => import("./pageClient"), { ssr: false })

export default function DashboardPageWrapper({
	projectId,
	user,
}: {
	projectId: string
	user: User
}) {
	return (
		<Suspense fallback={<div>Loading dashboard...</div>}>
			<DashboardClient projectId={projectId} user={user} />
		</Suspense>
	)
}
