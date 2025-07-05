import { ChartConfig, ChartDataPoint } from "@/types/dashboard/charts"

// Transform database data to chart data format

export function transformToChartData(
	dbData: Record<string, unknown>[],
	config: ChartConfig
): ChartDataPoint[] {
	if (!dbData || !Array.isArray(dbData) || dbData.length === 0) {
		return []
	}

	// Helper to normalize a row to a chart point
	function normalizeRow(row: Record<string, unknown>): ChartDataPoint {
		const chartPoint: ChartDataPoint = {}
		// Set X-axis value (category/label)
		const xValue = row[config.xAxisColumn]
		if (typeof xValue === "number") {
			chartPoint[config.xAxisColumn] = isFinite(xValue) ? xValue : ""
		} else if (typeof xValue === "string") {
			const parsed = parseFloat(xValue)
			if (!isNaN(parsed) && isFinite(parsed)) {
				chartPoint[config.xAxisColumn] = parsed
			} else {
				chartPoint[config.xAxisColumn] = xValue || ""
			}
		} else {
			chartPoint[config.xAxisColumn] = ""
		}
		// Set Y-axis values (numeric data)
		config.yAxisColumns.forEach((column) => {
			let value = row[column]
			if (value === null || value === undefined) value = 0
			let numValue: number = 0
			if (typeof value === "number") {
				numValue = isFinite(value) ? value : 0
			} else if (typeof value === "string") {
				const parsed = parseFloat(value)
				numValue = isFinite(parsed) ? parsed : 0
			} else {
				numValue = 0
			}
			chartPoint[column] = numValue
		})
		return chartPoint
	}

	// Filter out invalid points (X is null/undefined/NaN, or all Y are null/NaN)
	const normalized = dbData.map(normalizeRow).filter((point) => {
		const x = point[config.xAxisColumn]
		// X must be string or number, not empty string, not NaN
		if (
			x === null ||
			x === undefined ||
			x === "" ||
			(typeof x === "number" && !isFinite(x))
		)
			return false
		// At least one Y must be a finite number (not always zero)
		return config.yAxisColumns.some(
			(col) => typeof point[col] === "number" && isFinite(point[col])
		)
	})

	if (!config.groupXAxis) {
		return normalized
	}

	/// Group by X and apply aggregation (sum or average)
	// groupAggregation can be 'sum' (default) or 'average'
	// @ts-expect-error: groupAggregation is optional and not in ChartConfig base type
	const aggregation: "sum" | "average" =
		config.groupAggregation === "average" ? "average" : "sum"
	// For average, we need to count occurrences per X value
	const grouped: Record<string, ChartDataPoint & { __count?: number }> = {}
	normalized.forEach((point) => {
		const x = point[config.xAxisColumn]
		if (
			x === null ||
			x === undefined ||
			x === "" ||
			(typeof x === "number" && !isFinite(x))
		)
			return
		const key = String(x)
		if (!grouped[key]) {
			grouped[key] = { [config.xAxisColumn]: key, __count: 0 }
			config.yAxisColumns.forEach((col) => {
				grouped[key][col] = 0
			})
		}
		grouped[key].__count = (grouped[key].__count || 0) + 1
		config.yAxisColumns.forEach((col) => {
			const val = point[col]
			if (typeof val === "number" && isFinite(val)) {
				grouped[key][col] =
					(typeof grouped[key][col] === "number" && isFinite(grouped[key][col])
						? grouped[key][col]
						: 0) + val
			}
		})
	})
	// If aggregation is average, divide each Y by __count
	return Object.values(grouped)
		.map((point) => {
			const safePoint: ChartDataPoint = { ...point }
			// X seguro: fuerza SIEMPRE a string
			safePoint[config.xAxisColumn] = String(
				safePoint[config.xAxisColumn] ?? ""
			)
			if (aggregation === "average" && point.__count && point.__count > 0) {
				config.yAxisColumns.forEach((col) => {
					if (typeof safePoint[col] === "number" && isFinite(safePoint[col])) {
						safePoint[col] = safePoint[col] / point.__count!
					}
				})
			}
			config.yAxisColumns.forEach((col) => {
				if (
					!(col in safePoint) ||
					typeof safePoint[col] !== "number" ||
					!isFinite(safePoint[col])
				) {
					safePoint[col] = 0
				}
			})
			return safePoint
		})
		.filter((point) => {
			const x = point[config.xAxisColumn]
			if (x === null || x === undefined || x === "") return false
			return config.yAxisColumns.every(
				(col) => typeof point[col] === "number" && isFinite(point[col])
			)
		})
}

// Generate chart configuration for Recharts

export function generateChartConfig(yAxisColumns: string[]) {
	const chartConfig: { [key: string]: { label: string; color: string } } = {}

	yAxisColumns.forEach((column, index) => {
		chartConfig[column] = {
			label: formatColumnLabel(column),
			color: `var(--chart-${(index % 5) + 1})`,
		}
	})

	return chartConfig
}

// Format column name to human-readable label

export function formatColumnLabel(columnName: string): string {
	return columnName
		.replace(/_/g, " ")
		.replace(/([A-Z])/g, " $1")
		.replace(/\b\w/g, (l) => l.toUpperCase())
		.trim()
}

//Validate chart configuration

export function validateChartConfig(config: ChartConfig): string | null {
	if (!config.tableName) {
		return "Table name is required"
	}

	if (!config.xAxisColumn) {
		return "X-axis column is required"
	}

	if (!config.yAxisColumns || config.yAxisColumns.length === 0) {
		return "At least one Y-axis column is required"
	}

	return null
}
