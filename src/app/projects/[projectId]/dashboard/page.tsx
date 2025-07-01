import DashboardPageWrapper from "./DashboardPageWrapper"

export default async function Page({
	params,
}: {
	params: Promise<{ projectId: string }>
}) {
	const { projectId } = await params
	return <DashboardPageWrapper projectId={projectId} />
}
