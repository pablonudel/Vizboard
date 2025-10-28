"use client"

import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/contexts/language-context"

export default function SectionHeader() {
	const { t } = useLanguage()

	return (
		<div>
			<div className='flex items-center gap-3'>
				<h2 className='text-3xl font-bold tracking-tight'>
					{t("account_settings_title")}
				</h2>
				{/* Plan Badge - mock value for now, replace with real plan when available */}
				<Badge
					variant='secondary'
					className='text-base rounded-full font-semibold'>
					{t("free_plan_title")}
				</Badge>
			</div>
			<p className='text-muted-foreground'>
				{t("account_settings_description")}
			</p>
		</div>
	)
}
