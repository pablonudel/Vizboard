import React from "react"

import type { Widget } from "@/types/dashboard/shared"
import { WidgetSettingsMenuSimple } from "../shared"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { usePathname } from "next/navigation"
import { WidgetError } from "@/components/ui/WidgetError"
import { useLanguage } from "@/contexts/language-context"

interface SectionTitleProps {
	widget: Widget
}

const SectionTitle: React.FC<SectionTitleProps> = ({ widget }) => {
	const projectData = useProjectData()
	const pathname = usePathname()
	const { t } = useLanguage()

	const isPublicDashboard =
		projectData?.isPublic && pathname.startsWith("/public/")

	if (!widget) {
		return (
			<WidgetError
				type='error'
				title={t("unable_to_load_widget")}
				description={t("widget_data_unavailable")}
			/>
		)
	}

	if (!widget.title) {
		return (
			<WidgetError
				type='configuration'
				title={t("widget_title_missing")}
				description={t("configure_widget_title")}
			/>
		)
	}

	return (
		<div className='flex gap-6 justify-between pt-10 pb-5 col-span-2 px-6'>
			<div>
				<h2 className='text-2xl mb-2'>{widget.title}</h2>
				{widget.description && (
					<p className='text-sm text-muted-foreground'>{widget.description}</p>
				)}
			</div>
			{!isPublicDashboard && <WidgetSettingsMenuSimple widget={widget} />}
		</div>
	)
}

export default SectionTitle
