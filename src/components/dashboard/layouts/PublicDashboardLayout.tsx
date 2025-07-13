"use client"

import DatatableWidget from "@/components/dashboard/widgets/datatable/datatableWidget"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget"
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget"
import SectionTitle from "@/components/dashboard/widgets/textblocks/sectionTitle"
import TextBlock from "@/components/dashboard/widgets/textblocks/textBlock"
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion"
import { Loading } from "@/components/ui/loading"
import { Grid2x2Plus } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

import { NavBar } from "@/components/navbar"
import type { Widget } from "@/types/dashboard/shared"

export default function PublicDashboardLayout() {
	const { t } = useLanguage()
	const projectData = useProjectData()
	if (!projectData) {
		return <Loading text='Loading project data...' />
	}
	// Use projectData.widgets or an empty array if not defined
	const widgets: Widget[] = projectData.widgets || []
	// orderedWidgetIds can come from projectData, if not, use natural order
	const orderedWidgetIds: string[] =
		projectData.orderedWidgetIds && projectData.orderedWidgetIds.length > 0
			? projectData.orderedWidgetIds
			: widgets.map((w: Widget) => w.id)
	const widgetMap: Record<string, Widget> = Object.fromEntries(
		widgets.map((w: Widget) => [w.id, w])
	)
	const orderedWidgets: Widget[] = orderedWidgetIds
		.map((id: string) => widgetMap[id])
		.filter(Boolean)

	const showNoWidgets = orderedWidgets.length === 0

	return (
		<>
			<NavBar />
			<div className='pt-20 pb-16'>
				<div className='pt-4'>
					{showNoWidgets ? (
						<div className='min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center p-8 text-center text-muted-foreground'>
							<Grid2x2Plus className='h-12 w-12 mb-4' />
							<h3 className='text-xl font-semibold mb-2'>
								{t("new_vizboard_coming_soon")}
							</h3>
						</div>
					) : (
						<>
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
								className='grid grid-cols-2 gap-4 md:gap-8 px-4 md:px-8 mt-4 overflow-x-auto'
								style={{ WebkitOverflowScrolling: "touch" }}>
								{orderedWidgets.map((widget: Widget) => {
									if (
										widget.type === "Integrated DataTable" ||
										(widget.type === "datatables" &&
											widget.subtype === "integrated_dataTable")
									) {
										return (
											<IntegratedDatatableWidget
												config={widget.configs}
												widget={widget}
												key={widget.id}
											/>
										)
									}
									// Datatable widgets (simple)
									if (
										widget.type === "datatable" ||
										widget.type === "datatables"
									) {
										return <DatatableWidget widget={widget} key={widget.id} />
									}
									// Chart widgets (bar, area, line, etc)
									if (
										widget.type === "Charts" ||
										widget.type === "Line" ||
										widget.type === "bar_charts" ||
										widget.type === "area_charts" ||
										widget.type === "line_charts"
									) {
										return <ChartWidget widget={widget} key={widget.id} />
									}
									// Section Title widget
									if (
										widget.type === "text_titles" &&
										widget.subtype === "section_title"
									) {
										return <SectionTitle widget={widget} key={widget.id} />
									}
									// Text Block widget
									if (
										widget.type === "text_titles" &&
										widget.subtype === "text_block"
									) {
										return <TextBlock widget={widget} key={widget.id} />
									}
									return null
								})}
							</div>
						</>
					)}
				</div>
			</div>
		</>
	)
}
