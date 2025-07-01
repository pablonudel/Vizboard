"use client"

import { DataTableConfig } from "@/components/dashboard/widgets/datatable/datatableConfig"
import IntegratedDatatableConfigDialog from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableConfigDialog"
import { DialogMode } from "@/store/dashboard/widgetDialogStore"
import { SelectedItem } from "@/types/widgets"
import { Widget } from "@prisma/client"
import { ChartConfigComponent } from "@/components/dashboard/widgets/charts/chartConfig"

interface ConfigRendererProps {
	selectedItem: SelectedItem
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
}

export const ConfigRenderer: React.FC<ConfigRendererProps> = ({
	selectedItem,
	mode,
	editingWidget,
	editingWidgetId,
	onClose,
	isDialogOpen,
}) => {
	const renderConfig = () => {
		// Create a unique key based on the widget being edited and dialog state
		const componentKey = editingWidget
			? `edit-${editingWidget.id}`
			: `create-${selectedItem.type}-${selectedItem.subtype || "default"}`

		// DEBUG: Log para ver qué llega en modo edit
		if (mode === "edit") {
			console.log("[ConfigRenderer] editingWidget:", editingWidget)
			console.log("[ConfigRenderer] selectedItem:", selectedItem)
		}

		switch (selectedItem.type) {
			case "DataTables":
				switch (selectedItem.subtype) {
					case "Simple DataTable":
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
					case "Integrated DataTable":
						return (
							<IntegratedDatatableConfigDialog
								key={componentKey}
								mode={mode}
								editingWidget={editingWidget}
								editingWidgetId={editingWidgetId}
								onClose={onClose}
								isDialogOpen={isDialogOpen}
							/>
						)
					default:
						return <div>Settings not available</div>
				}
			case "Area Charts":
			case "Bar Charts":
			case "Line Charts":
			case "Pie Charts": {
				// Mapeo de subtipos a chartType
				const chartSubtypeToType = {
					"Basic Area": "Area",
					"Basic Line": "Line",
					"Basic Bar": "Bar",
					// Agrega más si tienes otros subtipos
				} as const

				let chartType: "Bar" | "Line" | "Area" | "Pie" = "Bar"
				if (
					mode === "edit" &&
					editingWidget &&
					editingWidget.configs &&
					typeof (editingWidget.configs as { chartType?: string }).chartType ===
						"string"
				) {
					let ct = (editingWidget.configs as { chartType?: string }).chartType
					// Mapea si es necesario
					if (["Basic Bar", "Basic Line", "Basic Area"].includes(ct)) {
						const chartSubtypeToType = {
							"Basic Area": "Area",
							"Basic Line": "Line",
							"Basic Bar": "Bar",
						} as const
						ct = chartSubtypeToType[ct as keyof typeof chartSubtypeToType]
					}
					if (["Bar", "Line", "Area", "Pie"].includes(ct!)) {
						chartType = ct as "Bar" | "Line" | "Area" | "Pie"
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

			// case "Graph":
			//   return (
			//     <GraphConfig
			//       key={componentKey}
			//       subtype={selectedItem.subtype || ""}
			//       mode={mode}
			//       editingWidget={editingWidget}
			//       onConfigChange={handleConfigChange}
			//     />
			//   );

			// case "Title":
			//   return <TitleConfig key={componentKey} mode={mode} editingWidget={editingWidget} onConfigChange={handleConfigChange} />;

			// case "Text":
			//   return <TextConfig key={componentKey} mode={mode} editingWidget={editingWidget} onConfigChange={handleConfigChange} />;

			default:
				return <div>Settings not available</div>
		}
	}

	return <div className='space-y-4'>{renderConfig()}</div>
}
