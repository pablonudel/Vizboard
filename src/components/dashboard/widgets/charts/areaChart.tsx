"use client"

import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	ChartLegend,
	ChartLegendContent,
} from "@/components/ui/chart"
import { ChartDataPoint } from "@/types/dashboard/charts"
import {
	Area,
	AreaChart,
	CartesianGrid,
	XAxis,
	LabelList,
	Brush,
} from "recharts"
import { useTheme } from "next-themes"
import { TooltipProps } from "recharts"

import { Widget } from "@prisma/client"
import React from "react"

interface AreaChartWidgetProps {
	data: ChartDataPoint[]
	xAxisColumn: string
	yAxisColumns: string[]
	className?: string
	widget?: Widget
	onToggleExpand?: (expanded: boolean) => void
}

export function AreaChartWidget({
	data,
	xAxisColumn,
	yAxisColumns,
	className,
	widget,
}: AreaChartWidgetProps) {
	const { theme } = useTheme()
	const isDark = theme === "dark" || theme === "system"

	// --- Brush controlado: SIEMPRE inicializa con los primeros 10, y permite expandir/recorrer ---
	const safeData = React.useMemo(() => {
		if (!Array.isArray(data)) return []
		return data.filter((d) => {
			if (!d) return false
			const x = d[xAxisColumn]
			if (
				x === undefined ||
				x === null ||
				x === "" ||
				(typeof x === "number" && !isFinite(x))
			) {
				return false
			}
			for (const yKey of yAxisColumns) {
				const y = d[yKey]
				if (typeof y !== "number" || !isFinite(y)) {
					return false
				}
			}
			return true
		})
	}, [data, xAxisColumn, yAxisColumns])

	const [brushRange, setBrushRange] = React.useState<{
		startIndex: number
		endIndex: number
	}>({
		startIndex: 0,
		endIndex: safeData.length > 10 ? 9 : Math.max(safeData.length - 1, 0),
	})

	// Resetear el rango cada vez que safeData o xAxisColumn cambian de forma relevante
	React.useEffect(() => {
		setBrushRange({
			startIndex: 0,
			endIndex: safeData.length > 10 ? 9 : Math.max(safeData.length - 1, 0),
		})
	}, [safeData, xAxisColumn])

	// Estado expandido: si el widget tiene configs, lo inicializa desde ahí
	// (cleanup) Remove unused expanded/setExpanded state

	const visibleCount = brushRange.endIndex - brushRange.startIndex + 1
	const showLabels = visibleCount <= 10

	// Chart colors
	const chartConfig: ChartConfig = {}
	yAxisColumns.forEach((column, index) => {
		chartConfig[column] = {
			label: column.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
			color: `var(--chart-${(index % 5) + 1})`,
		}
	})

	// ...existing code...

	if (!safeData || safeData.length === 0) {
		return (
			<div className='flex items-center justify-center h-[300px] text-muted-foreground'>
				No data available for chart
			</div>
		)
	}

	// Tooltip
	function CustomChartTooltipContent(props: TooltipProps<string, string>) {
		const { label, payload, ...rest } = props
		let formattedLabel = label
		if (typeof label === "string" && /^\d{4}-\d{2}-\d{2}/.test(label)) {
			const date = new Date(label)
			if (!isNaN(date.getTime())) {
				formattedLabel = date.toLocaleString() // local date + time
			}
		}
		let groupSubtitle: string | null = null
		const configs =
			widget && typeof widget.configs === "object" ? widget.configs : undefined
		if (configs && configs.groupXAxis) {
			groupSubtitle =
				configs.groupAggregation === "average" ? "Average" : "Total"
		}
		return (
			<ChartTooltipContent
				{...rest}
				label={formattedLabel}
				payload={payload}
				labelAddon={groupSubtitle}
			/>
		)
	}

	return (
		<ChartContainer config={chartConfig} className={className}>
			<AreaChart className='h-full w-full' accessibilityLayer data={safeData}>
				<CartesianGrid vertical={false} />
				<XAxis
					dataKey={xAxisColumn}
					tickLine={false}
					tickMargin={10}
					axisLine={false}
					tickFormatter={(value: string | number) => {
						const str = String(value)
						if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
							const date = new Date(str)
							if (!isNaN(date.getTime())) {
								// Formato local corto (xx/xx/xxxx)
								return date.toLocaleDateString()
							}
						}
						return str.length > 10 ? `${str.slice(0, 10)}...` : str
					}}
				/>
				<ChartTooltip content={<CustomChartTooltipContent />} />
				<ChartLegend content={<ChartLegendContent />} />
				{safeData.length > 10 && (
					<Brush
						dataKey={xAxisColumn}
						height={20}
						stroke={isDark ? "oklch(62.3% 0.214 259.815)" : "#F54900"}
						travellerWidth={6}
						fill='transparent'
						alwaysShowText={true}
						startIndex={brushRange.startIndex}
						endIndex={brushRange.endIndex}
						onChange={(range) => {
							if (
								typeof range?.startIndex === "number" &&
								typeof range?.endIndex === "number"
							) {
								setBrushRange({
									startIndex: range.startIndex,
									endIndex: range.endIndex,
								})
							}
						}}
						tickFormatter={(value: string | number) => {
							const str = String(value)
							if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
								const date = new Date(str)
								if (!isNaN(date.getTime())) {
									return date.toLocaleDateString()
								}
							}
							return str.length > 10 ? `${str.slice(0, 10)}...` : str
						}}
					/>
				)}
				<defs>
					{yAxisColumns.map((column) => (
						<linearGradient
							key={column}
							id={`gradient-${column}`}
							x1='0'
							y1='0'
							x2='0'
							y2='1'>
							<stop
								offset='5%'
								stopColor={chartConfig[column]?.color}
								stopOpacity={0.8}
							/>
							<stop
								offset='95%'
								stopColor={chartConfig[column]?.color}
								stopOpacity={0}
							/>
						</linearGradient>
					))}
				</defs>
				{yAxisColumns.map((column) => (
					<Area
						key={column}
						dataKey={column}
						type='natural'
						fill={`url(#gradient-${column})`}
						stroke={chartConfig[column]?.color}
						strokeWidth={2}
						dot={{ r: 4, fill: chartConfig[column]?.color }}
						activeDot={{ r: 6, strokeWidth: 0 }}>
						{showLabels && (
							<LabelList
								position='top'
								offset={12}
								className='fill-foreground'
								fontSize={12}
								formatter={(value: string | number) => {
									const str = String(value)
									return str.length > 6 ? `${str.slice(0, 6)}...` : str
								}}
							/>
						)}
					</Area>
				))}
			</AreaChart>
		</ChartContainer>
	)
}
