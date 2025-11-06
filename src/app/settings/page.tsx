import { getUserBySession } from "@/app/actions/user/user"
import { NavBar } from "@/components/navbar"
import SettingsPage from "@/components/settings/settingsPage"
import { redirect } from "next/navigation"

export default async function Page() {
	const res = await getUserBySession()
	if (!res.success || !res.user) {
		redirect("/")
	}
	const user = res.user!
	return (
		<>
			<NavBar user={user} />
			<SettingsPage user={user} />
		</>
	)
}
