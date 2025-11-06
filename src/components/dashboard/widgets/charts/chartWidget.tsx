"use client"

import { upsertWidgetAction } from "@/app/actions/dashboard/index"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card"
import { WidgetError } from "@/components/ui/WidgetError"
import { useLanguage } from "@/contexts/language-context"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"
import { useTableDataWithSchema } from "@/hooks/useTableDataWithSchema"
import { widgets } from "@/lib/widget"
import { ChartConfig } from "@/types/dashboard/charts"
import type { Widget as AppWidget } from "@/types/dashboard/shared"
import { Connection } from "@/types/dashboard/shared"
import { BarChart3, ChevronLeft, ChevronRight, Info } from "lucide-react"
import { usePathname } from "next/navigation"
import React, { useMemo } from "react"
import { WidgetSettingsMenu } from "../shared"
import { AreaChartWidget } from "./areaChart"
import { BarChartWidget } from "./barChart"
import { LineChartWidget } from "./lineChart"
import { transformToChartData } from "./utils/dataTransformer"

type ChartWidgetConfigs = ChartConfig & { description?: string }

export function ChartWidget({ widget }: { widget: AppWidget }) {
	const projectData = useProjectData()
	const pathname = usePathname()
	const { t } = useLanguage()
	// Normalize configs: prefer an object shape, narrow to ChartWidgetConfigs when available
	const configsAny =
		widget.configs &&
		typeof widget.configs === "object" &&
		!Array.isArray(widget.configs)
			? (widget.configs as AppWidget["configs"])
			: undefined
	const configs = configsAny as ChartWidgetConfigs | undefined

	// Extract configuration
	const tableName = configs?.tableName || ""
	const connectionId = configs?.connectionId
	const xAxisColumn = configs?.xAxisColumn || ""
	const yAxisColumns = configs?.yAxisColumns || []
	// Normaliza chartType a minúsculas para evitar bugs de casing
	const chartType = (configs?.chartType || "bar").toLowerCase()

	const projectId = projectData?.id

	// Determine if we should fetch data
	const shouldFetch = Boolean(
		projectId && tableName && xAxisColumn && yAxisColumns.length > 0
	)

	// Prepare hook parameters
	const hookParams: {
		projectId?: string
		tableName?: string
		resetKey: string
		connectionId?: string
	} = {
		projectId: shouldFetch ? projectId : undefined,
		tableName: shouldFetch ? tableName : undefined,
		resetKey: `${projectId}-${tableName}-${connectionId || "default"}-chart`,
	}

	if (shouldFetch && connectionId) {
		hookParams.connectionId = connectionId
	}

	// Fetch data with strict config to prevent stale data display
	const { data, loading, error, refetch } = useTableDataWithSchema({
		...hookParams,
		strict: true,
	})
	const isOnline = useOnlineStatus()

	// Get connection title for display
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
		// Connection model uses 'name' in app types
		if (!connection) return undefined
		return connection.name || connection.id
	}, [connectionId, projectData])

	// Transform data for chart
	const chartData = useMemo(() => {
		if (!data || !configs) return []
		return transformToChartData(data as Record<string, unknown>[], configs)
	}, [data, configs])

	// Initialize expanded state
	const [expanded, setExpanded] = React.useState(() => {
		if (configsAny && "expanded" in configsAny) {
			return Boolean(configsAny.expanded)
		}
		return false
	})

	const colSpanClass = expanded
		? "col-span-2 xl:col-span-2"
		: "col-span-2 xl:col-span-1"

	// Handler for toggle and persistence
	const handleToggleExpand = async () => {
		const newExpanded = !expanded
		setExpanded(newExpanded)
		const baseCfg = (configsAny || {}) as Record<string, unknown>
		const newConfigs = {
			...(baseCfg as Record<string, unknown>),
			expanded: newExpanded,
		}
		await upsertWidgetAction({ ...widget, configs: newConfigs }, widget.id)
		if (widget.projectId) {
			const { mutate } = await import("swr")
			mutate(`/api/projects/${widget.projectId}/dashboard`)
		}
	}

	const isPublicDashboard =
		projectData?.isPublic && pathname && pathname.startsWith("/public/")

	// Get icon for widget type
	const widgetTypeIcon = useMemo(() => {
		const found = widgets.find((w) => w.type === widget.type)
		return found?.icon || BarChart3
	}, [widget.type])

	return (
		<Card
			className={`bg-muted/50 border-none rounded-md min-w-0 max-h-[448px] flex flex-col ${colSpanClass}`}>
			<CardHeader>
				<CardTitle className='flex gap-3 items-center justify-between'>
					<div className='flex gap-3 items-center flex-wrap'>
						{React.createElement(widgetTypeIcon, { className: "h-5 w-5" })}
						<span
							className='truncate ellipsis block flex-1 min-w-0'
							style={{ maxWidth: "100%" }}
							title={widget.title}>
							{widget.title}
						</span>
						{connectionTitle && (
							<Badge variant='outline' className='ml-1'>
								{connectionTitle}
							</Badge>
						)}
					</div>
					<div className='flex items-center gap-3'>
						{widget.description && (
							<HoverCard>
								<HoverCardTrigger asChild>
									<Info size={18} />
								</HoverCardTrigger>
								<HoverCardContent className='w-96'>
									<p>{widget.description}</p>
								</HoverCardContent>
							</HoverCard>
						)}
						<div className='flex items-center gap-2'>
							{!isPublicDashboard && (
								<button
									type='button'
									className='hidden xl:flex items-center justify-center p-1 rounded hover:bg-muted transition'
									onClick={handleToggleExpand}
									aria-label={
										expanded ? t("collapse_chart") : t("expand_chart")
									}
									aria-pressed={expanded}>
									{expanded ? (
										<ChevronLeft className='h-4 w-4' aria-hidden='true' />
									) : (
										<ChevronRight className='h-4 w-4' aria-hidden='true' />
									)}
								</button>
							)}
							<WidgetSettingsMenu widget={widget} onRefresh={refetch} />
						</div>
					</div>
				</CardTitle>
			</CardHeader>
			<CardContent className='flex-1 flex flex-col min-h-0'>
				{!shouldFetch && (
					<WidgetError
						type='configuration'
						title={t("configuration_incomplete")}
						description={t("chart_widget_error_loading_dashboard", {
							error: "Configuration missing",
						})}
					/>
				)}

				{shouldFetch && (
					<>
						{!isOnline && (
							<WidgetError
								type='offline'
								title={t("connection_lost")}
								description={t("check_internet_connection")}
							/>
						)}

						{isOnline && loading && (
							<WidgetError
								type='loading'
								title={t("loading_table_data")}
								description={t("please_wait_while_loading")}
							/>
						)}

						{isOnline && error && (
							<WidgetError
								type='error'
								title={t("unable_to_load_data")}
								description={t("data_fetch_failed_check_connection")}
							/>
						)}

						{isOnline &&
							!loading &&
							!error &&
							(!chartData || chartData.length === 0) && (
								<WidgetError
									type='no-data'
									title={t("no_data_available")}
									description={t("table_contains_no_records")}
								/>
							)}

						{isOnline &&
							!loading &&
							!error &&
							chartData &&
							chartData.length > 0 && (
								<>
									{chartType === "bar" && (
										<BarChartWidget
											data={chartData}
											xAxisColumn={xAxisColumn}
											yAxisColumns={yAxisColumns}
											className='h-full w-full'
											widget={widget}
										/>
									)}
									{chartType === "line" && (
										<LineChartWidget
											data={chartData}
											xAxisColumn={xAxisColumn}
											yAxisColumns={yAxisColumns}
											className='h-full w-full'
											widget={widget}
										/>
									)}
									{chartType === "area" && (
										<AreaChartWidget
											data={chartData}
											xAxisColumn={xAxisColumn}
											yAxisColumns={yAxisColumns}
											className='h-full w-full'
											widget={widget}
										/>
									)}
									{!["bar", "line", "area"].includes(chartType) && (
										<WidgetError
											type='configuration'
											title={t("configuration_incomplete")}
											description={`Chart type "${chartType}" is not supported yet.`}
										/>
									)}
								</>
							)}
					</>
				)}
			</CardContent>
		</Card>
	)
}
