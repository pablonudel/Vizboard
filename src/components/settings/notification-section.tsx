import React, { useState } from "react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import { toast } from "sonner"
import { Mail, Bell, ShieldCheck, RotateCcw } from "lucide-react"

export function NotificationSection() {
	const { t } = useLanguage()
	const [emailNotifications, setEmailNotifications] = useState(true)
	const [pushNotifications, setPushNotifications] = useState(false)
	const [securityNotifications, setSecurityNotifications] = useState(true)
	const [saving, setSaving] = useState(false)
	const [lastSaved, setLastSaved] = useState<string | null>(null)

	const handleSave = () => {
		setSaving(true)
		setTimeout(() => {
			setSaving(false)
			const now = new Date()
			setLastSaved(now.toLocaleTimeString())
			toast.success(
				t("notification_preferences_saved") || "Notification preferences saved",
				{
					description:
						t("notification_preferences_saved_desc") ||
						"Your notification preferences have been updated.",
				}
			)
		}, 900)
	}

	const handleReset = () => {
		setEmailNotifications(true)
		setPushNotifications(false)
		setSecurityNotifications(true)
		setLastSaved(null)
		toast.info(
			t("notification_preferences_reset") ||
				"Notification preferences reset to default"
		)
	}

	return (
		<div className='space-y-6'>
			<div>
				<h3 className='text-3xl font-bold tracking-tight'>
					{t("notification_settings_title") || "Notification Settings"}
				</h3>
				<p className='text-muted-foreground'>
					{t("notification_settings_description") ||
						"Manage how you receive notifications for important updates."}
				</p>
			</div>
			<Card>
				<CardContent className='space-y-6'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-3'>
							<Mail className='h-5 w-5 text-primary' />
							<div>
								<span className='text-base font-medium'>
									{t("email_notifications") || "Email notifications"}
								</span>
								<div className='text-xs text-muted-foreground'>
									{t("email_notifications_desc") ||
										"Receive important updates via email."}
								</div>
							</div>
						</div>
						<Switch
							checked={emailNotifications}
							onCheckedChange={(checked) => {
								setEmailNotifications(checked)
								toast.info(
									checked
										? t("email_notifications_enabled") ||
												"Email notifications enabled"
										: t("email_notifications_disabled") ||
												"Email notifications disabled"
								)
							}}
						/>
					</div>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-3'>
							<Bell className='h-5 w-5 text-primary' />
							<div>
								<span className='text-base font-medium'>
									{t("push_notifications") || "Push notifications"}
								</span>
								<div className='text-xs text-muted-foreground'>
									{t("push_notifications_desc") ||
										"Get instant push notifications on your device."}
								</div>
							</div>
						</div>
						<Switch
							checked={pushNotifications}
							onCheckedChange={(checked) => {
								setPushNotifications(checked)
								toast.info(
									checked
										? t("push_notifications_enabled") ||
												"Push notifications enabled"
										: t("push_notifications_disabled") ||
												"Push notifications disabled"
								)
							}}
						/>
					</div>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-3'>
							<ShieldCheck className='h-5 w-5 text-primary' />
							<div>
								<span className='text-base font-medium'>
									{t("security_notifications") || "Security alerts"}
								</span>
								<div className='text-xs text-muted-foreground'>
									{t("security_notifications_desc") ||
										"Be notified about security-related activity."}
								</div>
							</div>
						</div>
						<Switch
							checked={securityNotifications}
							onCheckedChange={(checked) => {
								setSecurityNotifications(checked)
								toast.info(
									checked
										? t("security_notifications_enabled") ||
												"Security alerts enabled"
										: t("security_notifications_disabled") ||
												"Security alerts disabled"
								)
							}}
						/>
					</div>
				</CardContent>
				<CardFooter className='flex flex-col items-end gap-2'>
					<div className='flex w-full justify-between items-center'>
						<Button
							variant='outline'
							size='sm'
							onClick={handleReset}
							type='button'>
							<RotateCcw className='h-4 w-4 mr-1' />{" "}
							{t("reset_to_default") || "Reset to default"}
						</Button>
						<Button onClick={handleSave} disabled={saving} className='ml-auto'>
							{saving
								? t("saving") || "Saving..."
								: t("save_changes_button") || "Save Changes"}
						</Button>
					</div>
					{lastSaved && (
						<div className='text-xs text-muted-foreground mt-1'>
							{t("last_saved_at") || "Last saved at"}: {lastSaved}
						</div>
					)}
				</CardFooter>
			</Card>
		</div>
	)
}
