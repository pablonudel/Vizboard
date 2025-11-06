import { DataTable } from "@/components/dashboard/widgets/datatable/data-table"
import { getTableColumnsFromSchema } from "@/components/dashboard/widgets/datatable/datatableColumns"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
} from "@/components/ui/select"
import { WidgetError } from "@/components/ui/WidgetError"
import { useLanguage } from "@/contexts/language-context"
import { useIntegratedTableData } from "@/hooks/useIntegratedTableData"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"
import type {
	ConfigData,
	Widget as DashboardWidget,
	TableSchema,
} from "@/types/dashboard/shared"
import type { ColumnDef } from "@tanstack/react-table"
import { Info, Table2 } from "lucide-react"
import React, { useCallback, useMemo, useState } from "react"
import {
	arrayFilterFn,
	dateRangeFilterFn,
	numberCustomFilterFn,
} from "../datatable/datatableColumns"
import { WidgetSettingsMenu } from "../shared"
import { withSourceColumn } from "./integratedDatatableColumns"

// Utility to clean headers
function cleanHeader(header: string) {
	return header.replace(/^_+/, "")
}

// Utility to calculate minimum column width
function getMinColWidth(headerText: string) {
	return Math.max(96, headerText.length * 10 + 24 + 20 + 12 + 24)
}

// Infer column type from sample data values
function inferColumnType(
	values: unknown[]
): "number" | "boolean" | "date" | "array" | "string" {
	const validValues = values.filter((v) => v != null)
	if (validValues.length === 0) return "string"

	// Check if all are numbers
	const allNumbers = validValues.every(
		(v) => typeof v === "number" || (typeof v === "string" && !isNaN(Number(v)))
	)
	if (allNumbers) return "number"

	// Check if all are booleans
	const allBooleans = validValues.every(
		(v) =>
			typeof v === "boolean" ||
			v === "true" ||
			v === "false" ||
			v === "True" ||
			v === "False"
	)
	if (allBooleans) return "boolean"

	// Check if all are arrays
	const allArrays = validValues.every((v) => Array.isArray(v))
	if (allArrays) return "array"

	// Check if values look like dates (ISO format or valid date strings)
	const allDates = validValues.every((v) => {
		if (typeof v !== "string") return false
		// Match ISO date format or common date patterns
		const datePattern =
			/^\d{4}-\d{2}-\d{2}|^\d{2}\/\d{2}\/\d{4}|^\d{2}-\d{2}-\d{4}/
		if (!datePattern.test(v)) return false
		const date = new Date(v)
		return !isNaN(date.getTime())
	})
	if (allDates) return "date"

	return "string"
}

// Generate columns with type inference from data
function getIntegratedColumnsFromData(
	data: Record<string, unknown>[],
	columnWidths: Record<string, number> = {}
): ColumnDef<Record<string, unknown>, unknown>[] {
	if (!data || data.length === 0) return []

	const firstRow = data[0]
	const columns = Object.keys(firstRow).filter((key) => key !== "dbsource")

	return columns.map((col) => {
		// Get sample values from first 100 rows to infer type
		const sampleValues = data.slice(0, 100).map((row) => row[col])
		const columnType = inferColumnType(sampleValues)
		const header = cleanHeader(col).toUpperCase()
		const minSize = getMinColWidth(header)

		const colDef: ColumnDef<Record<string, unknown>, unknown> = {
			accessorKey: col,
			header,
			size: columnWidths[col] || 180,
			minSize,
			enableResizing: true,
			enableColumnFilter: true,
			meta: {
				type:
					columnType === "array"
						? "string"
						: (columnType as "string" | "number" | "boolean" | "date"),
			},
		}

		// Add appropriate cell formatter and filter based on type
		if (columnType === "date") {
			colDef.filterFn = dateRangeFilterFn
			colDef.cell = (info) => {
				const value = info.getValue()
				if (!value) return ""
				const date = new Date(value as string)
				if (isNaN(date.getTime())) return String(value)
				return date
					.toLocaleString(undefined, {
						day: "2-digit",
						month: "2-digit",
						year: "numeric",
					})
					.replace(",", "")
			}
		} else if (columnType === "number") {
			colDef.filterFn = numberCustomFilterFn
			colDef.cell = (info) => {
				const value = info.getValue()
				return typeof value === "number" ? value : Number(value)
			}
		} else if (columnType === "boolean") {
			colDef.cell = (info) => {
				const value = info.getValue()
				if (value === true || value === "true" || value === "True")
					return "True"
				if (value === false || value === "false" || value === "False")
					return "False"
				return ""
			}
		} else if (columnType === "array") {
			colDef.filterFn = arrayFilterFn
			colDef.cell = (info) => {
				const value = info.getValue()
				if (Array.isArray(value)) return value.join(", ")
				if (typeof value === "string") return value
				return value == null ? "" : String(value)
			}
		} else {
			// String type - default behavior
			colDef.cell = (info) => {
				const value = info.getValue()
				const width = info.column?.getSize?.() || columnWidths[col] || 180
				return (
					<span
						style={{
							display: "inline-block",
							width,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							verticalAlign: "bottom",
						}}
						title={value == null ? "" : String(value)}>
						{value == null ? "" : String(value)}
					</span>
				)
			}
		}

		return colDef
	})
}

interface IntegratedDatatableWidgetProps {
	config: ConfigData & { connectionIds: string[]; table: string }
	widget?: DashboardWidget
}

const IntegratedDatatableWidget = ({
	config,
	widget,
}: IntegratedDatatableWidgetProps) => {
	const projectData = useProjectData()
	const { t } = useLanguage()
	const isOnline = useOnlineStatus()

	const tables = useMemo(
		() =>
			Array.isArray(config?.tables)
				? config.tables
				: config?.table
				? [config.table]
				: [],
		[config?.tables, config?.table]
	)
	// Unique key for local persistence
	const widgetKey = `integrateddatatable_selectedTable_${
		widget?.id || config?.table || ""
	}`

	// Local state for the selected table, initialized from localStorage if it exists and is valid
	const [selectedTable, setSelectedTableState] = useState<string>(() => {
		if (typeof window !== "undefined") {
			const stored = window.localStorage.getItem(widgetKey)
			if (stored && tables.includes(stored)) return stored
		}
		return tables[0] || ""
	})

	// Persist selection in localStorage
	const setSelectedTable = useCallback(
		(table: string) => {
			setSelectedTableState(table)
			if (typeof window !== "undefined") {
				window.localStorage.setItem(widgetKey, table)
			}
		},
		[widgetKey]
	)

	// Reset selectedTable only if the saved table no longer exists
	React.useEffect(() => {
		if (!tables.includes(selectedTable)) {
			setSelectedTable(tables[0] || "")
		}
	}, [tables, selectedTable, setSelectedTable])

	// Use local state for column filters (like traditional table)
	const [columnFilters, setColumnFilters] = useState<
		{ id: string; value: unknown }[]
	>([])

	const projectId = projectData?.id

	const shouldFetch = Boolean(
		projectId && selectedTable && config?.connectionIds?.length
	)

	// Use the integrated table data hook with unified configuration
	const { data, loading, error, refetch } = useIntegratedTableData({
		projectId: shouldFetch ? projectId : undefined,
		tableName: shouldFetch ? selectedTable : undefined,
		connectionIds: shouldFetch ? config.connectionIds : undefined,
		resetKey: `${projectId}-${selectedTable}-integrated`,
		strict: true,
	})

	// Get schema from the first connection as reference
	const schema: TableSchema | undefined = useMemo(() => {
		if (!projectData || !config?.connectionIds?.length || !selectedTable)
			return undefined
		const firstConnId = config.connectionIds[0]
		return projectData.schemas?.[firstConnId]?.[selectedTable]
	}, [projectData, config, selectedTable])

	// Get connection names for source column
	const sourceNames = useMemo(() => {
		if (!projectData || !config?.connectionIds) return []
		return config.connectionIds
			.map(
				(id: string) =>
					projectData.connections.find((c) => c.id === id)?.name || id
			)
			.filter(Boolean)
	}, [projectData, config])

	// Memoize columns for performance, prefer schema-based columns
	const columns: ColumnDef<Record<string, unknown>, unknown>[] = useMemo(() => {
		let baseCols: ColumnDef<Record<string, unknown>, unknown>[] = []
		if (schema) {
			// Use schema-based columns when available
			baseCols = getTableColumnsFromSchema(
				projectData.schemas?.[config.connectionIds[0]],
				selectedTable
			) as ColumnDef<Record<string, unknown>, unknown>[]
		} else if (data && Array.isArray(data) && data.length > 0) {
			// Infer columns from data with type detection
			baseCols = getIntegratedColumnsFromData(data)
		}
		const cols = withSourceColumn(baseCols, sourceNames)
		return cols
	}, [schema, data, config, projectData, sourceNames, selectedTable])

	return (
		<Card className='bg-muted/50 border-none rounded-md min-w-0 col-span-2'>
			<CardHeader>
				<CardTitle className='flex gap-3 items-start md:items-center justify-between'>
					<div className='flex items-start md:items-center gap-3 grow flex-col md:flex-row'>
						<div className='flex items-center gap-3 grow'>
							<div className='flex gap-3 items-center flex-wrap'>
								<Table2 />
								<span
									className='truncate ellipsis block flex-1 min-w-0'
									style={{ maxWidth: "100%" }}
									title={widget?.title}>
									{widget?.title}
								</span>
								<Badge variant='secondary' className='ml-2'>
									{t("multi_db_badge")}
								</Badge>
							</div>
							{widget?.description && (
								<HoverCard>
									<HoverCardTrigger asChild>
										<button
											type='button'
											className='p-1 rounded-full hover:bg-muted transition-colors focus:outline-none'>
											<Info className='h-4 w-4 text-primary' />
										</button>
									</HoverCardTrigger>
									<HoverCardContent className='max-w-xs w-96'>
										{widget.description}
									</HoverCardContent>
								</HoverCard>
							)}
						</div>
						{tables.length > 0 ? (
							<Select value={selectedTable} onValueChange={setSelectedTable}>
								<SelectTrigger
									className='w-[200px]'
									aria-label={t("select_table")}
									aria-haspopup='listbox'
									aria-expanded={false}>
									{selectedTable
										? selectedTable.toUpperCase()
										: t("select_table")}
								</SelectTrigger>
								<SelectContent>
									<ScrollArea>
										<div className='max-h-48'>
											{tables
												.sort((a, b) =>
													a.toLowerCase().localeCompare(b.toLowerCase())
												)
												.map((table: string, index: number) => (
													<SelectItem key={index} value={table}>
														{table.toUpperCase()}
													</SelectItem>
												))}
										</div>
									</ScrollArea>
								</SelectContent>
							</Select>
						) : (
							<span className='text-muted-foreground'>
								{t("no_tables_available")}
							</span>
						)}
					</div>
					<WidgetSettingsMenu widget={widget!} onRefresh={refetch} />
				</CardTitle>
			</CardHeader>
			<CardContent>
				{!config || !config.connectionIds || tables.length === 0 ? (
					<WidgetError
						type='configuration'
						title={t("configuration_incomplete")}
						description={t("configure_connections_and_tables")}
					/>
				) : !shouldFetch ? (
					<WidgetError
						type='configuration'
						title={t("select_table_to_view_data")}
						description={t("choose_table_from_dropdown")}
					/>
				) : !isOnline ? (
					<WidgetError
						type='offline'
						title={t("connection_lost")}
						description={t("check_internet_connection")}
					/>
				) : error ? (
					<WidgetError
						type='error'
						title={t("unable_to_load_data")}
						description={t("data_fetch_failed_check_connection")}
					/>
				) : loading ? (
					<WidgetError
						type='loading'
						title={t("multi_db_widget_loading") || t("loading_table_data")}
						description={t("please_wait_while_loading")}
					/>
				) : !data || !Array.isArray(data) || data.length === 0 ? (
					<WidgetError
						type='no-data'
						title={t("no_data_available")}
						description={t("table_contains_no_records")}
					/>
				) : (
					<DataTable
						columns={columns}
						data={data}
						tableKey={selectedTable}
						searchPlaceholder={t("multi_db_widget_search_placeholder", {
							table: selectedTable,
						})}
						columnFilters={columnFilters}
						onColumnFiltersChange={setColumnFilters}
					/>
				)}
			</CardContent>
		</Card>
	)
}

export default IntegratedDatatableWidget
