"use client"

import { upsertWidgetAction } from "@/app/actions/dashboard/index"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/contexts/language-context"
import { useProjectConnections } from "@/hooks/projects/useProjectConnections"
import { useWidget } from "@/hooks/useWidget"
import { WIDGET_SWR_CONFIG } from "@/lib/swrConfig"
import {
	DialogMode,
	useDialogActions,
	useEditingWidget,
} from "@/store/dashboard/widgetDialogStore"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { ChartConfig } from "@/types/dashboard/charts"
import { Widget } from "@prisma/client"
import {
	Activity,
	AlertCircle,
	BarChart3,
	CheckCircle,
	ChevronRight,
	Database,
	Loader2,
	PieChart,
	Table,
	TrendingUp,
} from "lucide-react"
import React, { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import extractWidgetTypeInfo from "../../../../lib/extractWidgetTypeInfo"

interface ChartConfigProps {
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
	chartType: "bar" | "line" | "area" | "pie"
}

interface AvailableConnection {
	id: string
	name: string
	type: string
	status: string
	hasSchema: boolean
	tables: string[]
}

interface ApiConnection {
	id: string
	title: string
	hasSchema: boolean
}

export const ChartConfigComponent: React.FC<ChartConfigProps> = ({
	mode,
	editingWidget,
	editingWidgetId,
	onClose,
	isDialogOpen,
	chartType,
}) => {
	const { t } = useLanguage()
	const projectData = useProjectData()
	const projectId = projectData?.id

	const { setFreshWidgetData } = useDialogActions()
	const { currentWidget } = useEditingWidget()

	const {
		widget: freshWidget,
		isLoading: widgetLoading,
		refreshWidget,
	} = useWidget(editingWidgetId)

	useEffect(() => {
		if (freshWidget) {
			setFreshWidgetData(freshWidget)
		}
		// setFreshWidgetData is stable from Zustand, no need in deps
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [freshWidget])

	const {
		connections,
		isLoading: connectionsLoading,
		isError: connectionsError,
	} = useProjectConnections(projectId || "")

	const dashboardLoading = connectionsLoading
	const dashboardError = connectionsError

	const [selectedConnectionId, setSelectedConnectionId] = useState<string>("")
	const [selectedTable, setSelectedTable] = useState<string>("")
	const [xAxisColumn, setXAxisColumn] = useState<string>("")
	const [yAxisColumns, setYAxisColumns] = useState<string[]>([])
	const [description, setDescription] = useState("")
	const [title, setTitle] = useState("")
	const [groupXAxis, setGroupXAxis] = useState<boolean>(false)
	const [groupAggregation, setGroupAggregation] = useState<"sum" | "average">(
		"sum"
	)

	// Create connections from real database connections
	const availableConnections: AvailableConnection[] = useMemo(() => {
		if (connections && connections.length > 0) {
			return connections
				.filter((conn: ApiConnection) => conn.hasSchema)
				.map(
					(conn: ApiConnection): AvailableConnection => ({
						id: conn.id,
						name: conn.title,
						type: "postgresql",
						status: "active",
						hasSchema: conn.hasSchema,
						tables: [],
					})
				)
		}
		return []
	}, [connections])

	// Get available tables from selected connection using schema API
	const { data: schemaData } = useSWR(
		selectedConnectionId &&
			selectedConnectionId !== "primary" &&
			selectedConnectionId.trim() !== ""
			? `/api/getschema?connectionId=${selectedConnectionId}`
			: null,
		async (url: string) => {
			const response = await fetch(url)
			if (!response.ok) {
				throw new Error("Failed to fetch schema")
			}
			return response.json()
		},
		WIDGET_SWR_CONFIG
	)

	const availableTables = useMemo(() => {
		if (!selectedConnectionId) return []
		if (schemaData?.schema && typeof schemaData.schema === "object") {
			return Object.keys(schemaData.schema).sort((a, b) =>
				a.toLowerCase().localeCompare(b.toLowerCase())
			)
		}
		return []
	}, [selectedConnectionId, schemaData])

	// Get available columns from selected table
	const availableColumns = useMemo(() => {
		if (!selectedTable || !schemaData?.schema) return []
		const table = schemaData.schema[selectedTable]
		if (table && Array.isArray(table.columns)) {
			return table.columns.map((col: { name: string; dataType: string }) => ({
				name: col.name,
				type: col.dataType,
			}))
		}
		return []
	}, [selectedTable, schemaData])

	// Separate numeric and non-numeric columns
	const { numericColumns, nonNumericColumns } = useMemo(() => {
		const numeric: string[] = []
		const nonNumeric: string[] = []

		availableColumns.forEach((col: { name: string; type: string }) => {
			const isNumeric = [
				"integer",
				"bigint",
				"decimal",
				"numeric",
				"real",
				"double precision",
				"smallint",
				"int",
				"float",
				"number",
			].includes(col.type.toLowerCase())
			if (isNumeric) {
				numeric.push(col.name)
			} else {
				nonNumeric.push(col.name)
			}
		})

		return { numericColumns: numeric, nonNumericColumns: nonNumeric }
	}, [availableColumns])

	// Initialize widget data for editing
	const widgetUpdatedAt = String(currentWidget?.updatedAt || "")

	useEffect(() => {
		if (
			isDialogOpen &&
			mode === "edit" &&
			currentWidget &&
			currentWidget.configs
		) {
			const configsRec =
				currentWidget.configs &&
				typeof currentWidget.configs === "object" &&
				!Array.isArray(currentWidget.configs)
					? (currentWidget.configs as Record<string, unknown>)
					: undefined

			if (configsRec && typeof configsRec.connectionId === "string") {
				setSelectedConnectionId(String(configsRec.connectionId))
			}

			if (configsRec && typeof configsRec.tableName === "string") {
				setSelectedTable(String(configsRec.tableName))
			}

			if (configsRec && typeof configsRec.xAxisColumn === "string") {
				setXAxisColumn(String(configsRec.xAxisColumn))
			}

			if (configsRec && Array.isArray(configsRec.yAxisColumns)) {
				setYAxisColumns(configsRec.yAxisColumns.map((v: unknown) => String(v)))
			}

			setDescription(currentWidget.description || "")
			setTitle(currentWidget.title || "")
			setGroupXAxis(Boolean(configsRec && configsRec.groupXAxis))
			setGroupAggregation(
				configsRec && configsRec.groupAggregation === "average"
					? "average"
					: "sum"
			)
		} else if (
			isDialogOpen &&
			mode === "create" &&
			availableConnections.length > 0
		) {
			setSelectedConnectionId(availableConnections[0].id)
			setSelectedTable("")
			setXAxisColumn("")
			setYAxisColumns([])
			setDescription("")
			setTitle("")
			setGroupXAxis(false)
			setGroupAggregation("sum")
		}
		// Using primitive values instead of objects to prevent infinite loops
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		currentWidget?.id,
		widgetUpdatedAt,
		mode,
		isDialogOpen,
		availableConnections.length,
	])

	// Force refresh widget data when dialog opens for editing
	// Only refresh once when dialog opens, not on every render
	const hasRefreshedRef = useRef(false)

	useEffect(() => {
		if (isDialogOpen && mode === "edit" && editingWidgetId) {
			if (!hasRefreshedRef.current) {
				hasRefreshedRef.current = true
				refreshWidget().catch((error) => {
					console.error("Chart config: Widget refresh failed:", error)
				})
			}
		} else {
			// Reset when dialog closes
			hasRefreshedRef.current = false
		}
		// refreshWidget is not memoized, adding it would cause infinite loop
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isDialogOpen, mode, editingWidgetId])

	// Reset form when connection or table changes
	useEffect(() => {
		if (mode === "create") {
			setXAxisColumn("")
			setYAxisColumns([])
		}
	}, [selectedConnectionId, selectedTable, mode])

	// Clear yAxisColumns if the available columns change
	useEffect(() => {
		setYAxisColumns((prev) =>
			prev.filter((col) => numericColumns.includes(col))
		)
	}, [numericColumns])

	const handleYAxisChange = (column: string, checked: boolean) => {
		setYAxisColumns((prev) => {
			const next = checked
				? [...prev, column]
				: prev.filter((col) => col !== column)
			return next
		})
	}

	const getChartIcon = () => {
		switch (chartType) {
			case "bar":
				return <BarChart3 className='h-5 w-5' />
			case "line":
				return <TrendingUp className='h-5 w-5' />
			case "area":
				return <Activity className='h-5 w-5' />
			case "pie":
				return <PieChart className='h-5 w-5' />
			default:
				return <BarChart3 className='h-5 w-5' />
		}
	}

	const { fetchWidgets } = useWidgetsStore()
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()

		if (!projectId) {
			throw new Error("No projectId found")
		}

		if (!selectedConnectionId) {
			throw new Error("No connection selected")
		}

		if (!selectedTable) {
			throw new Error("No table selected")
		}

		if (!xAxisColumn) {
			throw new Error("X-axis column is required")
		}

		if (yAxisColumns.length === 0) {
			throw new Error("At least one Y-axis column is required")
		}

		if (!title.trim()) {
			throw new Error("Title is required")
		}

		// Filter yAxisColumns to avoid residual columns
		const filteredYAxisColumns = yAxisColumns.filter((col) =>
			numericColumns.includes(col)
		)
		let expanded: boolean | undefined = undefined
		if (
			currentWidget &&
			typeof currentWidget.configs === "object" &&
			"expanded" in currentWidget.configs!
		) {
			expanded = Boolean(currentWidget.configs.expanded)
		}
		const configs: ChartConfig & {
			expanded?: boolean
			groupAggregation?: "sum" | "average"
		} = {
			connectionId: selectedConnectionId,
			tableName: selectedTable,
			xAxisColumn,
			yAxisColumns: filteredYAxisColumns,
			chartType,
			groupXAxis,
			...(groupXAxis ? { groupAggregation } : {}),
			...(expanded !== undefined ? { expanded } : {}),
		}

		// Map chartType to widget type and subtype to save correctly (snake_case)
		const chartTypeKey = chartType.toLowerCase()
		const chartTypeToType: Record<string, string> = {
			bar: "bar_charts",
			line: "line_charts",
			area: "area_charts",
			pie: "pie_charts",
		}
		const chartTypeToSubtype: Record<string, string> = {
			bar: "basic_bar",
			line: "basic_line",
			area: "basic_area",
			pie: "basic_pie",
		}
		const widgetData = {
			projectId,
			type: chartTypeToType[chartTypeKey] || "bar_charts",
			subtype: chartTypeToSubtype[chartTypeKey] || "basic_bar",
			title:
				title ||
				`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`,
			description,
			configs,
		}
		// Normalize type/subtype before sending
		const normalizedWidgetData = {
			...widgetData,
			...extractWidgetTypeInfo(widgetData),
		}

		await upsertWidgetAction(normalizedWidgetData, currentWidget?.id)
		await fetchWidgets(projectId)
		onClose()
	}

	// Loading states
	if (!projectId) {
		return (
			<div className='flex items-center justify-center py-8'>
				<Alert>
					<AlertCircle className='h-4 w-4' />
					<AlertDescription>
						{t("chart_widget_no_project_selected")}
					</AlertDescription>
				</Alert>
			</div>
		)
	}

	if (dashboardLoading || (editingWidgetId && widgetLoading)) {
		return (
			<div className='flex items-center justify-center py-8'>
				<div className='flex items-center gap-2'>
					<Loader2 className='h-4 w-4 animate-spin' />
					<span className='text-muted-foreground'>
						{t("chart_widget_loading_config")}
					</span>
				</div>
			</div>
		)
	}

	if (dashboardError) {
		return (
			<Alert variant='destructive'>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					{t("chart_widget_error_loading_dashboard", {
						error: String(dashboardError),
					})}
				</AlertDescription>
			</Alert>
		)
	}

	return (
		<form onSubmit={handleSubmit} className='space-y-6'>
			{/* Title Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>{t("chart_widget_title")}</h3>
					<Badge variant='destructive' className='text-xs'>
						{t("chart_widget_required")}
					</Badge>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{t("chart_widget_enter_title", { chartType })}
				</p>
				<Input
					type='text'
					className='input input-bordered w-full min-h-[40px] rounded-md px-3 py-2 border'
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					required
					maxLength={100}
				/>
			</div>
			{/* Description Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>
						{t("chart_widget_description")}
					</h3>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{t("chart_widget_add_optional_description", { chartType })}
				</p>
				<Textarea
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					className='min-h-[80px]'
				/>
			</div>
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2 text-lg'>
						<Database className='h-5 w-5' />
						{t("chart_widget_select_connection")}
						<Badge variant='destructive' className='text-xs'>
							{t("chart_widget_required")}
						</Badge>
					</CardTitle>
					<CardDescription>
						{t("chart_widget_select_connection_desc")}
					</CardDescription>
				</CardHeader>
				<CardContent className='space-y-3'>
					<Select
						value={selectedConnectionId}
						onValueChange={setSelectedConnectionId}>
						<SelectTrigger className='w-full'>
							<SelectValue
								placeholder={t("chart_widget_choose_connection_placeholder")}
							/>
						</SelectTrigger>
						<SelectContent>
							{availableConnections.map((connection) => (
								<SelectItem key={connection.id} value={connection.id}>
									<div className='flex items-center gap-2'>
										<Database className='h-4 w-4' />
										<span>{connection.name}</span>
										<Badge variant='secondary' className='ml-auto text-xs'>
											{connection.type}
										</Badge>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{availableConnections.length === 0 && (
						<Alert>
							<AlertCircle className='h-4 w-4' />
							<AlertDescription>
								{t("chart_widget_no_connections")}
							</AlertDescription>
						</Alert>
					)}
				</CardContent>
			</Card>
			{selectedConnectionId && availableTables.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2 text-lg'>
							<Table className='h-5 w-5' />
							{t("chart_widget_select_table")}
							<Badge variant='destructive' className='text-xs'>
								{t("chart_widget_required")}
							</Badge>
						</CardTitle>
						<CardDescription>
							{t("chart_widget_select_table_desc")}
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Select value={selectedTable} onValueChange={setSelectedTable}>
							<SelectTrigger className='w-full'>
								<SelectValue
									placeholder={t("chart_widget_choose_table_placeholder")}
								/>
							</SelectTrigger>
							<SelectContent>
								{availableTables.map((table) => (
									<SelectItem key={table} value={table}>
										<div className='flex items-center gap-2'>
											<Table className='h-4 w-4' />
											<span>{table.toUpperCase()}</span>
										</div>
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</CardContent>
				</Card>
			)}
			{selectedTable && availableColumns.length > 0 && (
				<>
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2 text-lg'>
								<div className='flex items-center gap-2'>
									{getChartIcon()}
									{t("chart_widget_categories_labels")}
									<Badge variant='outline'>
										{t("chart_widget_x_axis_column")}
									</Badge>
								</div>
								<Badge variant='destructive' className='text-xs'>
									{t("chart_widget_required")}
								</Badge>
							</CardTitle>
							<CardDescription>
								{t("chart_widget_select_x_axis_column")}
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-3'>
							<Select value={xAxisColumn} onValueChange={setXAxisColumn}>
								<SelectTrigger className='w-full'>
									<SelectValue
										placeholder={t("chart_widget_select_x_axis_column")}
									/>
								</SelectTrigger>
								<SelectContent>
									{nonNumericColumns.map((column) => (
										<SelectItem key={column} value={column}>
											<div className='flex items-center gap-2'>
												<span>{column}</span>
												<Badge variant='outline' className='ml-auto text-xs'>
													{t("chart_widget_text")}
												</Badge>
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{nonNumericColumns.length === 0 && (
								<Alert>
									<AlertCircle className='h-4 w-4' />
									<AlertDescription>
										{t("chart_widget_no_text_columns")}
									</AlertDescription>
								</Alert>
							)}
						</CardContent>
					</Card>
					{xAxisColumn && (
						<Card>
							<CardHeader>
								<CardTitle className='flex items-center gap-2 text-lg'>
									<div className='flex items-center gap-2'>
										{getChartIcon()}
										{t("chart_widget_values")}
										<Badge variant='outline'>
											{t("chart_widget_y_axis_columns")}
										</Badge>
									</div>
									<Badge variant='destructive' className='text-xs'>
										{t("chart_widget_required")}
									</Badge>
								</CardTitle>
								<CardDescription>
									{t("chart_widget_select_y_axis_columns")}
								</CardDescription>
							</CardHeader>
							<CardContent>
								{numericColumns.length > 0 ? (
									<ScrollArea className='h-48 w-full rounded-md border'>
										<div className='p-4 space-y-3'>
											{numericColumns.map((column, index) => (
												<div key={column} className='space-y-3'>
													{index !== 0 && <Separator />}
													<div className='flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors'>
														<Switch
															id={column}
															checked={yAxisColumns.includes(column)}
															onCheckedChange={(checked) =>
																handleYAxisChange(column, checked as boolean)
															}
															className='data-table-switch'
														/>
														<Label
															htmlFor={column}
															className='flex-1 cursor-pointer font-medium'>
															{column}
														</Label>
														<Badge variant='secondary' className='text-xs'>
															{t("chart_widget_numeric")}
														</Badge>
														{yAxisColumns.includes(column) && (
															<CheckCircle className='h-4 w-4 text-green-600' />
														)}
													</div>
												</div>
											))}
										</div>
									</ScrollArea>
								) : (
									<Alert>
										<AlertCircle className='h-4 w-4' />
										<AlertDescription>
											{t("chart_widget_no_numeric_columns")}
										</AlertDescription>
									</Alert>
								)}
								<div className='mt-3 text-sm text-muted-foreground'>
									{t("chart_widget_numeric_columns_selected", {
										selected: String(yAxisColumns.length),
										total: String(numericColumns.length),
									})}
								</div>
								<div className='mt-6 flex items-center justify-between gap-3 h-10'>
									<div className='flex items-center gap-2'>
										<Checkbox
											id='group-x-axis'
											checked={groupXAxis}
											onCheckedChange={(checked) => setGroupXAxis(!!checked)}
										/>
										<Label htmlFor='group-x-axis' className='cursor-pointer'>
											{t("chart_widget_group_values")}
										</Label>
									</div>
									{groupXAxis && (
										<div className='ml-4 flex items-center gap-2'>
											<Label htmlFor='group-aggregation' className='text-xs'>
												{t("chart_widget_aggregation_mode")}
											</Label>
											<Select
												value={groupAggregation}
												onValueChange={(val) =>
													setGroupAggregation(val as "sum" | "average")
												}>
												<SelectTrigger className='w-[120px] h-8'>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='sum'>
														{t("chart_widget_sum")}
													</SelectItem>
													<SelectItem value='average'>
														{t("chart_widget_average")}
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					)}
				</>
			)}

			{selectedConnectionId && availableTables.length === 0 && (
				<Card>
					<CardContent className='pt-6'>
						<div className='text-center py-8 border-2 border-dashed border-muted rounded-lg'>
							<Table className='h-12 w-12 mx-auto text-muted-foreground mb-3' />
							<p className='text-muted-foreground font-medium'>
								{t("chart_widget_no_tables_found")}
							</p>
							<p className='text-sm text-muted-foreground mt-1'>
								{t("chart_widget_no_tables_accessible")}
							</p>
						</div>
					</CardContent>
				</Card>
			)}

			<div className='flex items-center justify-between pt-4'>
				<Button variant='outline' type='button' onClick={onClose}>
					{t("chart_widget_cancel")}
				</Button>
				<Button
					type='submit'
					disabled={
						!selectedConnectionId ||
						!selectedTable ||
						!xAxisColumn ||
						yAxisColumns.length === 0
					}
					className='min-w-[140px]'>
					{editingWidget ? (
						<>
							<CheckCircle className='h-4 w-4 mr-2' />
							{t("chart_widget_update_chart", { chartType })}
						</>
					) : (
						<>
							<ChevronRight className='h-4 w-4 mr-2' />
							{t("chart_widget_create_chart", { chartType })}
						</>
					)}
				</Button>
			</div>
		</form>
	)
}
