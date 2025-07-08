import React, { useCallback, useMemo, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table2 } from "lucide-react"
import { WidgetSettingsMenu } from "../shared"
import { DataTable } from "@/components/dashboard/widgets/datatable/data-table"
import type { Widget as DashboardWidget } from "@/types/dashboard/shared"
import type { TableSchema } from "@/types/dashboard/shared"
import type { ColumnDef } from "@tanstack/react-table"
import type { ConfigData } from "@/types/widgets"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { getTableColumnsFromSchema } from "@/components/dashboard/widgets/datatable/datatableColumns"
import { withSourceColumn } from "./integratedDatatableColumns"
import {
	Select,
	SelectTrigger,
	SelectContent,
	SelectItem,
} from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"
import { Badge } from "@/components/ui/badge"
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Info } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useIntegratedTableData } from "@/hooks/useIntegratedTableData"
import { WidgetError } from "@/components/ui/WidgetError"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"

// Utility to clean headers
function cleanHeader(header: string) {
	return header.replace(/^_+/, "")
}

// Generate columns with filters and source first
function getIntegratedColumns(
	columns: string[]
): ColumnDef<Record<string, unknown>, unknown>[] {
	// dbsource primero
	const ordered = ["dbsource", ...columns.filter((c) => c !== "dbsource")]
	return ordered.map((col) => ({
		accessorKey: col,
		header: cleanHeader(col).toUpperCase(),
		enableColumnFilter: true,
	}))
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
					projectData.connections.find((c) => c.id === id)?.title ||
					projectData.connections.find((c) => c.id === id)?.name ||
					id
			)
			.filter(Boolean)
	}, [projectData, config])

	// Memoize columns for performance, prefer schema-based columns
	const columns: ColumnDef<Record<string, unknown>, unknown>[] = useMemo(() => {
		let baseCols: ColumnDef<Record<string, unknown>, unknown>[] = []
		if (schema) {
			baseCols = getTableColumnsFromSchema(
				projectData.schemas?.[config.connectionIds[0]],
				selectedTable
			)
		} else if (data && Array.isArray(data)) {
			// For integrated data, we need to extract columns from the data structure
			// Since data is now T[] | null, we need to infer columns from the first row
			const firstRow = data[0]
			if (firstRow && typeof firstRow === "object") {
				const dataColumns = Object.keys(firstRow).filter(
					(key) => key !== "dbsource"
				)
				baseCols = getIntegratedColumns(["dbsource", ...dataColumns])
			}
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
									title={widget.title}>
									{widget.title}
								</span>
								{/* <span className='font-semibold truncate text-ellipsis min-w-0'>
									{widget?.title || t("multi_db_widget_title")}
								</span> */}
								<Badge variant='secondary' className='ml-2'>
									{t("multi_db_badge")}
								</Badge>
							</div>
							{widget.description && (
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
								<SelectTrigger className='w-[200px]'>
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
					<WidgetSettingsMenu widget={widget} onRefresh={refetch} />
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
						type="offline"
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
