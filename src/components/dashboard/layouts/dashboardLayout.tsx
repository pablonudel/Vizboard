"use client"

import DatatableWidget from "@/components/dashboard/widgets/datatable/datatableWidget"
import { ConfigDialog } from "@/components/dashboard/widgets/shared"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { useEffect } from "react"
// import { Separator } from "@/components/ui/separator"
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget"
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget"
import { normalizeIntegratedConfig } from "@/components/dashboard/widgets/integratedDatatable/normalizeIntegratedConfig"
import SectionTitle from "@/components/dashboard/widgets/textblocks/sectionTitle"
import TextBlock from "@/components/dashboard/widgets/textblocks/textBlock"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion"
import { Loading } from "@/components/ui/loading"
import {
	SidebarInset,
	SidebarTrigger,
	useSidebar,
} from "@/components/ui/sidebar"
import { UserMenu } from "@/components/userMenu"
import { useLanguage } from "@/contexts/language-context"
import type { Widget as AppWidget } from "@/types/dashboard/shared"
import type { User } from "@prisma/client"
import { Grid2x2Plus, Grid2x2X } from "lucide-react"
import { useSession } from "next-auth/react"
import { useMemo } from "react"

type Widget = {
	id: string
	type: string
	configs?: Record<string, unknown>
	subtype?: string | null
	title?: string | null
	projectId?: string
	createdAt?: Date
	updatedAt?: Date
}

// Narrow a loose widget shape (from DB/prisma) into the AppWidget runtime shape
function narrowToAppWidget(w: Widget): AppWidget | undefined {
	if (!w) return undefined
	const rw = w as Record<string, unknown>
	if (!rw.id || typeof rw.type !== "string") return undefined
	const configsVal =
		rw.configs && typeof rw.configs === "object"
			? (rw.configs as AppWidget["configs"])
			: ({} as AppWidget["configs"])
	return {
		id: String(rw.id),
		projectId: String(rw.projectId ?? ""),
		title: typeof rw.title === "string" ? rw.title : "",
		description: typeof rw.description === "string" ? rw.description : null,
		type: String(rw.type),
		subtype: typeof rw.subtype === "string" ? rw.subtype : null,
		configs: configsVal,
		createdAt: rw.createdAt ? new Date(String(rw.createdAt)) : new Date(),
		updatedAt: rw.updatedAt ? new Date(String(rw.updatedAt)) : new Date(),
	}
}

export default DashboardContent

function DashboardContent({ user }: { user: User }) {
	const projectData = useProjectData()
	// session/status returned by useSession may be useful later; avoid unused-vars for now
	void useSession()
	const { widgets, orderedWidgetIds, fetchWidgets, isLoading, error } =
		useWidgetsStore()
	useSidebar()

	const { resetWidgets } = useWidgetsStore()
	const { t } = useLanguage()
	useEffect(() => {
		if (projectData?.id) {
			resetWidgets()
			fetchWidgets(projectData.id)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [projectData?.id])

	const orderedWidgets = useMemo(() => {
		if (!orderedWidgetIds || orderedWidgetIds.length === 0) return widgets
		const widgetMap = Object.fromEntries(widgets.map((w: Widget) => [w.id, w]))
		return orderedWidgetIds.map((id: string) => widgetMap[id]).filter(Boolean)
	}, [widgets, orderedWidgetIds])

	if (!projectData) {
		return <Loading text={t("dashboard_loading_project_data")} />
	}
	if (isLoading && !useWidgetsStore.getState().hasLoadedOnce) {
		return <Loading text={t("dashboard_loading_widgets")} />
	}
	if (error) {
		return (
			<div className='h-full col-span-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
				<Grid2x2X className='h-12 w-12 mb-4' />
				<h3 className='text-xl font-semibold mb-2'>
					{t("dashboard_error_loading_widgets")}
				</h3>
			</div>
		)
	}
	const showNoWidgets = !isLoading && orderedWidgets.length === 0

	return (
		<SidebarInset>
			<header className='flex h-20 shrink-0 items-center gap-2 transition-[width,height] border-b ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12'>
				<div className='flex items-center justify-between w-full gap-2 px-4 md:px-8'>
					<div className='flex items-center gap-4'>
						<SidebarTrigger className='-ml-1' />
					</div>
					<UserMenu user={user} />
				</div>
			</header>
			<ConfigDialog projectId={projectData.id} />
			{showNoWidgets ? (
				<div className='h-full col-span-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
					<Grid2x2Plus className='h-12 w-12 mb-4' />
					<h3 className='text-xl font-semibold mb-2'>
						{t("dashboard_no_widgets_title", { project: projectData.title })}
						<br />
						{t("dashboard_no_widgets_subtitle")}
					</h3>
				</div>
			) : (
				<div className='pt-4 md:pt-8'>
					{projectData.description ? (
						<Accordion type='single' collapsible className='w-full'>
							<AccordionItem value='description'>
								<AccordionTrigger className='text-3xl px-4 md:px-8'>
									<h1>{projectData.title}</h1>
								</AccordionTrigger>
								<AccordionContent className='text-muted-foreground px-4 md:px-8'>
									<p>{projectData.description}</p>
								</AccordionContent>
							</AccordionItem>
						</Accordion>
					) : (
						<h1 className='text-3xl px-4 md:px-8'>{projectData.title}</h1>
					)}
					<div
						className='grid grid-cols-2 gap-4 md:gap-8 p-4 md:p-8 overflow-x-auto'
						style={{ WebkitOverflowScrolling: "touch" }}>
						{orderedWidgets.map((widget: Widget) => {
							const type = String(widget.type ?? "").toLowerCase()
							const subtype =
								typeof widget.subtype === "string"
									? widget.subtype.toLowerCase()
									: ""
							// Handle integrated datatable specially by narrowing configs
							if (
								type === "datatables" &&
								(subtype === "integrated_datatable" ||
									subtype === "integrated_datatable")
							) {
								const config = normalizeIntegratedConfig(widget.configs)
								if (config) {
									const appW = narrowToAppWidget(widget)
									if (!appW) return null
									return (
										<IntegratedDatatableWidget
											config={config}
											widget={appW}
											key={widget.id}
										/>
									)
								}
								return null
							}

							const appWidget = narrowToAppWidget(widget)
							if (!appWidget) return null

							if (type === "datatables") {
								return <DatatableWidget widget={appWidget} key={widget.id} />
							}

							if (
								[
									"area_charts",
									"bar_charts",
									"line_charts",
									"pie_charts",
									"area charts",
									"bar charts",
									"line charts",
									"pie charts",
									"bar",
									"line",
									"area",
									"pie",
								].includes(type)
							) {
								return <ChartWidget widget={appWidget} key={widget.id} />
							}

							if (type === "text_titles" && subtype === "section_title") {
								return <SectionTitle widget={appWidget} key={widget.id} />
							}

							if (type === "text_titles" && subtype === "text_block") {
								return <TextBlock widget={appWidget} key={widget.id} />
							}

							return null
						})}
					</div>
				</div>
			)}
		</SidebarInset>
	)
}
