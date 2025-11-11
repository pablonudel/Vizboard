import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { useLanguage } from "@/contexts/language-context"
import type { User as UserType } from "@prisma/client"
import { signOut } from "next-auth/react"
import { toast } from "sonner"
import { Button } from "../ui/button"
import DeleteAccountDialog from "./accountSection/deleteAccountDialog"
import ProfilePicture from "./accountSection/profilePicture"
import SectionHeader from "./accountSection/sectionHeader"
import UserEmailForm from "./accountSection/userEmailForm"
import UserInfoForm from "./accountSection/userInfoForm"
import UserPasswordForm from "./accountSection/userPasswordForm"

export function SettingsAccountSection({ user }: { user: UserType | null }) {
	const { t } = useLanguage()

	async function handleLogOut() {
		try {
			await signOut({ callbackUrl: "/" })
		} catch (error) {
			console.log("Error logging out:", error)
		}
	}

	return (
		<div className='space-y-6'>
			<SectionHeader />

			{/* Profile picture */}
			<Card>
				<CardHeader>
					<CardTitle>{t("profile_picture_title")}</CardTitle>
				</CardHeader>
				<CardContent className='space-y-4'>
					{user ? <ProfilePicture user={user} /> : <p>User not founded</p>}
				</CardContent>
			</Card>

			{/* Full name */}
			<Card>
				<CardHeader>
					<CardTitle>{t("full_name_title")}</CardTitle>
				</CardHeader>
				<CardContent className='space-y-4'>
					<UserInfoForm user={user!} />
				</CardContent>
			</Card>

			{/* Contact email */}
			<Card>
				<CardHeader>
					<CardTitle>{t("contact_email_title")}</CardTitle>
					<CardDescription>{t("contact_email_description")}</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					<UserEmailForm user={user!} />
				</CardContent>
			</Card>

			{/* Password */}
			{user?.password && (
				<Card>
					<CardHeader>
						<CardTitle>{t("password_title")}</CardTitle>
						<CardDescription>{t("password_description")}</CardDescription>
					</CardHeader>
					<CardContent className='space-y-4'>
						<UserPasswordForm user={user!} />
					</CardContent>
				</Card>
			)}

			{/* Two-factor authentication */}
			<Card>
				<CardHeader>
					<CardTitle>{t("two_factor_auth_title")}</CardTitle>
					<CardDescription>{t("two_factor_auth_description")}</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					<div className='flex items-center justify-between'>
						<div>
							<p className='font-medium'>{t("2fa_status_label")}</p>
							<p className='text-sm text-muted-foreground'>
								{t("2fa_currently_disabled")}
							</p>
						</div>
						<Switch
							checked={false}
							aria-label={t("2fa_status_label")}
							onCheckedChange={() => toast.info(t("2fa_coming_soon"))}
						/>
					</div>
					<p className='text-sm text-muted-foreground'>
						{t("2fa_enable_instructions")}
					</p>
				</CardContent>
			</Card>

			{/* Connected devices */}
			<Card>
				<CardHeader>
					<CardTitle>{t("connected_devices_title")}</CardTitle>
					<CardDescription>
						{t("connected_devices_description")}
					</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					<div className='flex items-center justify-between'>
						<div>
							<p className='font-medium'>{t("current_session_label")}</p>
							<p className='text-sm text-muted-foreground'>
								{t("current_session_details")}
							</p>
						</div>
						<Button variant='outline' size='sm' onClick={handleLogOut}>
							{t("logout_button")}
						</Button>
					</div>
					<div className='flex items-center justify-between'>
						<div>
							<p className='font-medium'>{t("other_sessions_label")}</p>
							<p className='text-sm text-muted-foreground'>
								{t("no_other_sessions")}
							</p>
						</div>
						<Button variant='outline' size='sm' onClick={handleLogOut}>
							{t("logout_all_button")}
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Delete account */}
			<Card>
				<CardHeader>
					<CardTitle>{t("delete_account_title")}</CardTitle>
					<CardDescription>{t("delete_account_description")}</CardDescription>
				</CardHeader>
				<CardContent className='space-y-4'>
					<DeleteAccountDialog user={user!} />
				</CardContent>
			</Card>
		</div>
	)
}
