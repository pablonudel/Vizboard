"use client"

import React from "react"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTableDataWithSchema } from "@/hooks/useTableDataWithSchema"
import { ChartConfig } from "@/types/dashboard/charts"
import { Connection } from "@/types/dashboard/shared"
import { Widget } from "@prisma/client"
import { BarChart3 } from "lucide-react"
import { useMemo } from "react"
import { WidgetSettingsMenu } from "../shared"
import { BarChartWidget } from "./barChart"
import { transformToChartData } from "./utils/dataTransformer"
import { LineChartWidget } from "./lineChart"
import { AreaChartWidget } from "./areaChart"
import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Info } from "lucide-react"
import { usePathname } from "next/navigation"
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card"

type ChartWidgetConfigs = ChartConfig & { description?: string }

export function ChartWidget({ widget }: { widget: Widget }) {
	const projectData = useProjectData()
	const pathname = usePathname()
	const configs = widget.configs as unknown as ChartWidgetConfigs | undefined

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

	// Fetch data
	const { data, loading, error, refetch } = useTableDataWithSchema(hookParams)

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
		// Usar 'title' en vez de 'name'
		return connection?.title
	}, [connectionId, projectData])

	// Transform data for chart
	const chartData = useMemo(() => {
		if (!data || !configs) return []
		return transformToChartData(data as Record<string, unknown>[], configs)
	}, [data, configs])

	// Inicializa expanded desde configs si existe
	const [expanded, setExpanded] = React.useState(() => {
		if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"expanded" in widget.configs
		) {
			return Boolean(widget.configs.expanded)
		}
		return false
	})

	// col-span-2 si expanded, si no xl:col-span-1
	const colSpanClass = expanded
		? "col-span-2 xl:col-span-2"
		: "col-span-2 xl:col-span-1"

	// Handler para toggle y persistencia
	const handleToggleExpand = async () => {
		const newExpanded = !expanded
		setExpanded(newExpanded)
		const newConfigs = { ...(widget.configs || {}), expanded: newExpanded }
		await upsertWidgetAction({ ...widget, configs: newConfigs }, widget.id)
		if (widget.projectId) {
			const { mutate } = await import("swr")
			mutate(`/api/projects/${widget.projectId}/dashboard`)
		}
	}

	const isPublicDashboard =
		projectData?.isPublic && pathname.startsWith("/public/")

	return (
		<Card
			className={`bg-muted/50 border-none rounded-md min-w-0 max-h-[448px] flex flex-col ${colSpanClass}`}>
			<CardHeader>
				<CardTitle className='flex gap-3 items-center justify-between'>
					<div className='flex gap-3 items-center'>
						<BarChart3 />
						<span>{widget.title}</span>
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
									onClick={handleToggleExpand}>
									{expanded ? (
										<ChevronLeft className='h-4 w-4' />
									) : (
										<ChevronRight className='h-4 w-4' />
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
					<div className='text-muted-foreground'>
						Chart configuration incomplete.
					</div>
				)}
				{shouldFetch && (
					<>
						{loading && (
							<div className='text-muted-foreground'>Loading chart data...</div>
						)}
						{error && <div className='text-destructive'>Error: {error}</div>}
						{!loading && !error && chartData && (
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
									<div className='text-muted-foreground'>
										Chart type &quot;{chartType}&quot; is not supported yet.
									</div>
								)}
							</>
						)}
					</>
				)}
			</CardContent>
		</Card>
	)
}
