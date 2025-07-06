import React, { useCallback, useMemo, useState } from "react"
import { Loading } from "@/components/ui/loading"
import useSWR from "swr"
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

	const { data, error, isLoading, mutate } = useSWR(
		config && config.connectionIds && selectedTable
			? ["/api/integrated-datatable", { ...config, table: selectedTable }]
			: null,
		([url, body]) =>
			fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			}).then((res) => res.json())
	)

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
		} else if (data && data.columns) {
			baseCols = getIntegratedColumns(data.columns)
		}
		const cols = withSourceColumn(baseCols, sourceNames)
		return cols
	}, [schema, data, config, projectData, sourceNames, selectedTable])

	return (
		<Card className='bg-muted/50 border-none rounded-md min-w-0 col-span-2'>
			<CardHeader>
				<CardTitle className='flex gap-3 items-center justify-between'>
					<div className='flex gap-3 items-center'>
						<Table2 />
						<span className='font-semibold text-lg'>
							{widget?.title || t("multi_db_widget_title")}
						</span>
						<Badge variant='secondary' className='ml-2'>
							Multi-Database
						</Badge>
					</div>
					<div className='flex items-center gap-3'>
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
						<Select value={selectedTable} onValueChange={setSelectedTable}>
							<SelectTrigger className='w-[200px]'>
								{selectedTable
									? selectedTable.toUpperCase()
									: "Sélectionnez une table"}
							</SelectTrigger>
							<SelectContent>
								{tables
									.sort((a, b) =>
										a.toLowerCase().localeCompare(b.toLowerCase())
									)
									.map((table: string, index: number) => (
										<SelectItem key={index} value={table}>
											{table.toUpperCase()}
										</SelectItem>
									))}
							</SelectContent>
						</Select>
						<WidgetSettingsMenu widget={widget} onRefresh={mutate} />
					</div>
				</CardTitle>
			</CardHeader>
			<CardContent>
				{!config || !config.connectionIds || tables.length === 0 ? (
					<div className='text-muted-foreground w-full text-center'>
						Data not found for this table.
					</div>
				) : isLoading ? (
					<Loading text={t("multi_db_widget_loading") || "Loading..."} />
				) : error ? (
					<div className='text-muted-foreground w-full text-center'>
						We were unable to load the data.
						<br />
						Please try again in a few minutes.
					</div>
				) : !data || !data.rows || !data.columns ? (
					<div className='text-muted-foreground w-full text-center'>
						Data not found for this table.
					</div>
				) : (
					<DataTable
						columns={columns}
						data={data.rows}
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
