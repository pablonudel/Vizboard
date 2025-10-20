import React from "react"

import type { Widget } from "@/types/dashboard/shared"
import { WidgetSettingsMenu } from "../shared"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { usePathname } from "next/navigation"
import { ScrollArea } from "@/components/ui/scroll-area"
import { WidgetError } from "@/components/ui/WidgetError"
import { useLanguage } from "@/contexts/language-context"

interface TextBlockProps {
	widget: Widget
}

const TextBlock: React.FC<TextBlockProps> = ({ widget }) => {
	const projectData = useProjectData()
	const pathname = usePathname()
	const { fetchWidgets } = useWidgetsStore()
	const { t } = useLanguage()

	const [expanded, setExpanded] = React.useState(() => {
		if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"expanded" in widget.configs
		) {
			return Boolean(widget.configs.expanded)
		}
		return false
	})

	const isPublicDashboard =
		projectData?.isPublic && pathname.startsWith("/public/")

	const colSpanClass = expanded
		? "col-span-2 xl:col-span-2"
		: "col-span-2 xl:col-span-1"

	// Toogle and persistence handler
	const handleToggleExpand = async () => {
		const newExpanded = !expanded
		setExpanded(newExpanded)
		const newConfigs = { ...(widget.configs || {}), expanded: newExpanded }
		await upsertWidgetAction({ ...widget, configs: newConfigs }, widget.id)
		if (widget.projectId) await fetchWidgets(widget.projectId)
	}

	if (!widget) {
		return (
			<WidgetError
				type='error'
				title={t("unable_to_load_widget")}
				description={t("widget_data_unavailable")}
			/>
		)
	}

	if (!widget.title && !widget.description) {
		return (
			<WidgetError
				type='configuration'
				title={t("widget_content_missing")}
				description={t("configure_widget_title_or_description")}
			/>
		)
	}

	return (
		<div className={`gap-6 pb-5 ${colSpanClass} p-6 h-full`}>
			<div className='flex w-full justify-end items-center flex-shrink-0 gap-2'>
				{!isPublicDashboard && (
					<div className='flex items-center gap-2'>
						<button
							type='button'
							className='hidden xl:flex items-center justify-center p-1 rounded hover:bg-muted transition'
							onClick={handleToggleExpand}
							aria-label={
								expanded ? t("collapse_text_block") : t("expand_text_block")
							}
							aria-pressed={expanded}>
							{expanded ? (
								<ChevronLeft className='h-4 w-4' aria-hidden='true' />
							) : (
								<ChevronRight className='h-4 w-4' aria-hidden='true' />
							)}
						</button>
						<WidgetSettingsMenu widget={widget} />
					</div>
				)}
				{/* Toggle solo visible en xl */}
			</div>
			<div className='h-full flex flex-col gap-2'>
				<span
					className='font-semibold truncate ellipsis block min-w-0'
					style={{ maxWidth: "100%" }}
					title={widget.title}>
					{widget.title}
				</span>
				<ScrollArea
					className='max-h-[290px] pr-4'
					style={{
						maskImage:
							"linear-gradient(to bottom, black calc(100% - 24px), transparent 100%)",
						WebkitMaskImage:
							"linear-gradient(to bottom, black calc(100% - 24px), transparent 100%)",
					}}>
					<p className='text-sm font-light text-muted-foreground whitespace-pre-line pb-5'>
						{widget.description}
					</p>
				</ScrollArea>
			</div>
		</div>
	)
}

export default TextBlock
