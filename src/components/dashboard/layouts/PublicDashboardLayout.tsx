"use client"

import DatatableWidget from "@/components/dashboard/widgets/datatable/datatableWidget"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget"
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget"
import SectionTitle from "@/components/dashboard/widgets/textblocks/sectionTitle"
import TextBlock from "@/components/dashboard/widgets/textblocks/textBlock"
import type { Widget } from "@/types/dashboard/shared"

export default function PublicDashboardLayout() {
	const projectData = useProjectData()
	if (!projectData) {
		return <div>Loading project data...</div>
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

	// DEBUG LOGS
	// console.log("WIDGETS", widgets)
	// console.log("ORDERED IDS", orderedWidgetIds)
	// console.log("ORDERED WIDGETS", orderedWidgets)

	return (
		<div className='min-h-screen bg-background'>
			<header className='flex h-16 items-center px-4 border-b'>
				<span className='font-bold text-lg'>{projectData.title}</span>
			</header>
			<div
				className='grid grid-cols-2 gap-4 p-4 mt-4 overflow-x-auto'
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
					if (widget.type === "datatable" || widget.type === "datatables") {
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
		</div>
	)
}
