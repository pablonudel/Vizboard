import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"
import ProjectsPage from "./ProjectsClientPage"
import { NavBar } from "@/components/navbar"

export default async function Page() {
	const session = await auth()
	if (!session?.user) {
		redirect("/login")
		return null
	}

	return (
		<>
			<NavBar />
			<ProjectsPage userId={session.user.id} />
		</>
	)
}
