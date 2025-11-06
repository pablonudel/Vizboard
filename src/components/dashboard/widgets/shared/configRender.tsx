"use client"

import { ChartConfigComponent } from "@/components/dashboard/widgets/charts/chartConfig"
import { DataTableConfig } from "@/components/dashboard/widgets/datatable/datatableConfig"
import IntegratedDatatableConfigDialog from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableConfigDialog"
import { TextBlockConfig } from "@/components/dashboard/widgets/textblocks/textBlocksConfig"
import { DialogMode } from "@/store/dashboard/widgetDialogStore"
import { SelectedItem } from "@/types/dashboard/shared"
import { Widget } from "@prisma/client"

interface ConfigRendererProps {
	selectedItem: SelectedItem
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
	projectId?: string
}

export const ConfigRenderer: React.FC<ConfigRendererProps> = ({
	selectedItem,
	mode,
	editingWidget,
	editingWidgetId,
	onClose,
	isDialogOpen,
	projectId,
}) => {
	const renderConfig = () => {
		// Use already-normalized type/subtype from selectedItem
		const normalizedType = selectedItem.type
		const normalizedSubtype = selectedItem.subtype || "default"
		const componentKey = editingWidget
			? `edit-${editingWidget?.id}`
			: `create-${normalizedType}-${normalizedSubtype || "default"}`

		switch (normalizedType) {
			case "datatables":
				switch (normalizedSubtype) {
					case "simple_dataTable":
						return (
							<DataTableConfig
								key={componentKey}
								mode={mode}
								editingWidget={editingWidget}
								editingWidgetId={editingWidgetId}
								onClose={onClose}
								isDialogOpen={isDialogOpen}
							/>
						)
					case "integrated_dataTable":
						return (
							<IntegratedDatatableConfigDialog
								key={componentKey}
								editingWidget={editingWidget}
								onClose={onClose}
								isDialogOpen={isDialogOpen}
							/>
						)
					default:
						return <div>Settings not available</div>
				}
			case "area_charts":
			case "bar_charts":
			case "line_charts":
			case "pie_charts": {
				const chartSubtypeToType = {
					basic_area: "area",
					basic_line: "line",
					basic_bar: "bar",
				} as const

				let chartType: "bar" | "line" | "area" | "pie" = "bar"
				if (
					mode === "edit" &&
					editingWidget &&
					editingWidget.configs &&
					typeof (editingWidget.configs as { chartType?: string }).chartType ===
						"string"
				) {
					let ct = (editingWidget.configs as { chartType?: string }).chartType
					const chartSubtypeToType = {
						basic_area: "area",
						linear_area: "area",
						step_area: "area",
						basic_line: "line",
						linear_line: "line",
						step_line: "line",
						basic_bar: "bar",
						stacked_bar: "bar",
						horizontal_bar: "bar",
						basic_pie: "pie",
						donut_pie: "pie",
						stacked_pie: "pie",
					} as const
					// ensure ct is a defined string before using it with 'in' or includes
					if (typeof ct === "string") {
						if (ct in chartSubtypeToType) {
							ct = chartSubtypeToType[ct as keyof typeof chartSubtypeToType]
						}
						if (["bar", "line", "area", "pie"].includes(ct)) {
							chartType = ct as "bar" | "line" | "area" | "pie"
						} else {
							return <div>Settings not available</div>
						}
					} else {
						return <div>Settings not available</div>
					}
				} else if (
					selectedItem.subtype &&
					chartSubtypeToType[
						selectedItem.subtype as keyof typeof chartSubtypeToType
					]
				) {
					chartType =
						chartSubtypeToType[
							selectedItem.subtype as keyof typeof chartSubtypeToType
						]
				} else {
					return <div>Settings not available</div>
				}
				return (
					<ChartConfigComponent
						key={componentKey}
						mode={mode}
						editingWidget={editingWidget}
						editingWidgetId={editingWidgetId}
						onClose={onClose}
						isDialogOpen={isDialogOpen}
						chartType={chartType}
					/>
				)
			}
			case "text_titles":
				return (
					<TextBlockConfig
						key={componentKey}
						mode={mode}
						editingWidget={editingWidget}
						editingWidgetId={editingWidgetId}
						onClose={onClose}
						isDialogOpen={isDialogOpen}
						type={normalizedType}
						subtype={normalizedSubtype}
						projectId={projectId}
					/>
				)
			default:
				return <div>Settings not available</div>
		}
	}

	return <div className='space-y-4'>{renderConfig()}</div>
}
