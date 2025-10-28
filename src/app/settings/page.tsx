import { NavBar } from "@/components/navbar"
import { redirect } from "next/navigation"
import { getUserBySession } from "../actions/user/user"
import SettingsPage from "./settingsPage"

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
