import React from "react"

import type { Widget } from "@/types/dashboard/shared"
import { WidgetSettingsMenuSimple } from "../shared"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { usePathname } from "next/navigation"

interface SectionTitleProps {
	widget: Widget
}

const SectionTitle: React.FC<SectionTitleProps> = ({ widget }) => {
	const projectData = useProjectData()
	const pathname = usePathname()

	const isPublicDashboard =
		projectData?.isPublic && pathname.startsWith("/public/")

	if (!widget) {
		return (
			<div className='text-muted-foreground w-full text-center'>
				We were unable to load the data.
				<br />
				Please try again in a few minutes.
			</div>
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
