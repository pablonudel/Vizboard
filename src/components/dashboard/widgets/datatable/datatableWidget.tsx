"use client"

import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
} from "@/components/ui/select"
import { WidgetError } from "@/components/ui/WidgetError"
import { useLanguage } from "@/contexts/language-context"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"
import { useTableDataWithSchema } from "@/hooks/useTableDataWithSchema"
import type {
	Widget as AppWidget,
	Connection,
	DatatableConfig,
} from "@/types/dashboard/shared"
import { ScrollArea } from "@radix-ui/react-scroll-area"
import { Info, Table2 } from "lucide-react"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { WidgetSettingsMenu } from "../shared"
import { DataTable } from "./data-table"
import { getTableColumnsFromSchema } from "./datatableColumns"

function DatatableWidget({ widget }: { widget: AppWidget }) {
	const { t } = useLanguage()
	const projectData = useProjectData()
	const isOnline = useOnlineStatus()
	const configs = widget.configs as DatatableConfig | undefined

	const tables = useMemo(
		() => (Array.isArray(configs?.tables) ? configs.tables : []),
		[configs?.tables]
	)

	const connectionId = configs?.connectionId
	const widgetKey = `datatable_selectedTable_${widget.id}`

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
	useEffect(() => {
		if (!tables.includes(selectedTable)) {
			setSelectedTable(tables[0] || "")
		}
	}, [tables, selectedTable, setSelectedTable])

	const projectId = projectData?.id

	const shouldFetch = Boolean(
		projectId && selectedTable && tables.includes(selectedTable)
	)

	// Use the hook with schema - only pass connectionId if it exists
	const hookParams: {
		projectId?: string
		tableName?: string
		resetKey: string
		connectionId?: string
	} = {
		projectId: shouldFetch ? projectId : undefined,
		tableName: shouldFetch ? selectedTable : undefined,
		resetKey: `${projectId}-${selectedTable}-${connectionId || "default"}`,
	}

	// Only pass connectionId if it exists, otherwise let the hook use projectId fallback
	if (shouldFetch && connectionId) {
		hookParams.connectionId = connectionId
	}

	const { data, loading, error, refetch, fullSchema } = useTableDataWithSchema({
		...hookParams,
		strict: true,
	})

	const connectionTitle = useMemo(() => {
		const connections = Array.isArray(projectData.connections)
			? projectData.connections
			: []

		if (!connectionId) {
			return undefined
		}
		const connection = connections.find(
			(conn: Connection) => conn.id === connectionId
		)
		// Prefer explicit 'name' from our Connection type; fall back to id if missing
		if (!connection) return undefined
		return connection.name || connection.id
	}, [connectionId, projectData])

	// Memoize columns based on projectData.schemas and selectedTable
	const columns = useMemo(() => {
		const schemas = projectData.schemas ?? {}
		let schemaTables: Record<string, unknown> | undefined
		if (connectionId && typeof schemas[connectionId] === "object") {
			schemaTables = schemas[connectionId] as Record<string, unknown>
		} else {
			// fallback: use first available schema
			const firstSchema = Object.values(schemas)[0]
			schemaTables =
				firstSchema && typeof firstSchema === "object"
					? (firstSchema as Record<string, unknown>)
					: undefined
		}
		let effectiveSchema = schemaTables
		if (!effectiveSchema || !effectiveSchema[selectedTable]) {
			// fullSchema is the complete object { [tableName]: ... }
			effectiveSchema =
				fullSchema && typeof fullSchema === "object" ? fullSchema : undefined
		}
		if (
			effectiveSchema &&
			typeof effectiveSchema === "object" &&
			effectiveSchema[selectedTable]
		) {
			const table = effectiveSchema[selectedTable] as {
				columns?: Record<string, unknown>[]
			}
			if (Array.isArray(table.columns)) {
				table.columns = table.columns.map((col) =>
					col.name === "dbaccess" ? { ...col, dataType: "json" } : col
				)
			}
		}
		if (!effectiveSchema || typeof effectiveSchema !== "object") {
			return []
		}
		return getTableColumnsFromSchema(effectiveSchema, selectedTable, {})
	}, [projectData.schemas, connectionId, selectedTable, fullSchema])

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
								{connectionTitle && (
									<Badge variant='secondary' className='ml-2'>
										{connectionTitle}
									</Badge>
								)}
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
					<WidgetSettingsMenu widget={widget} onRefresh={refetch} />
				</CardTitle>
			</CardHeader>
			<CardContent>
				{tables.length === 0 ? (
					<WidgetError
						type='configuration'
						title={t("no_tables_configured")}
						description={t("configure_tables_to_display_data")}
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
						title={t("loading_table_data")}
						description={t("please_wait_while_loading")}
					/>
				) : !data || data.length === 0 ? (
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
						searchPlaceholder={t("search_in", { table: selectedTable })}
					/>
				)}
			</CardContent>
		</Card>
	)
}

export default React.memo(DatatableWidget)
