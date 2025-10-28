import { getUserBySession } from "@/app/actions/user/user"
import { redirect } from "next/navigation"
import DashboardPageWrapper from "./DashboardPageWrapper"

export default async function Page({
	params,
}: {
	params: Promise<{ projectId: string }>
}) {
	const { projectId } = await params
	const res = await getUserBySession()
	if (!res.success || !res.user) {
		redirect("/")
	}
	const user = res.user!
	return <DashboardPageWrapper projectId={projectId} user={user} />
}
