"use client"

import DatatableWidget from "@/components/dashboard/widgets/datatable/datatableWidget"
import { ConfigDialog } from "@/components/dashboard/widgets/shared"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { useEffect } from "react"
// import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { UserMenu } from "@/components/userMenu"
import { useSession } from "next-auth/react"
import { useMemo } from "react"
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget"
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget"
import { useSidebar } from "@/components/ui/sidebar"
import { Loading } from "@/components/ui/loading"
import SectionTitle from "@/components/dashboard/widgets/textblocks/sectionTitle"
import TextBlock from "@/components/dashboard/widgets/textblocks/textBlock"
import { Grid2x2Plus, Grid2x2X } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion"

type Widget = {
	id: string
	type: string
	configs?: unknown
}

export default DashboardContent

function DashboardContent() {
	const projectData = useProjectData()
	const { data: session, status } = useSession()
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
					<UserMenu User={session?.user} Status={status} />
				</div>
			</header>
			{/* Pass projectId explicitly to ConfigDialog for correct widget creation in empty dashboards */}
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
							const type = widget.type?.toLowerCase()
							const subtype = widget.subtype?.toLowerCase?.() || ""
							if (
								type === "datatables" &&
								(subtype === "integrated_datatable" ||
									subtype === "integrated_dataTable")
							) {
								return (
									<IntegratedDatatableWidget
										config={widget.configs}
										widget={widget}
										key={widget.id}
									/>
								)
							} else if (type === "datatables") {
								// Default/simple datatable
								return <DatatableWidget widget={widget} key={widget.id} />
							} else if (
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
								return <ChartWidget widget={widget} key={widget.id} />
							} else if (
								type === "text_titles" &&
								subtype === "section_title"
							) {
								return <SectionTitle widget={widget} key={widget.id} />
							} else if (type === "text_titles" && subtype === "text_block") {
								return <TextBlock widget={widget} key={widget.id} />
							}
							return null
						})}
					</div>
				</div>
			)}
		</SidebarInset>
	)
}
