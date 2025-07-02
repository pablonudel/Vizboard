/**
 * Data transformer utilities for chart widgets
 */

import { ChartConfig, ChartDataPoint } from "@/types/dashboard/charts";

/**
 * Transform database data to chart data format
 */
export function transformToChartData(
  dbData: Record<string, unknown>[], 
  config: ChartConfig
): ChartDataPoint[] {
  if (!dbData || !Array.isArray(dbData) || dbData.length === 0) {
    return [];
  }

  return dbData.map(row => {
    const chartPoint: ChartDataPoint = {};

    // Set X-axis value (category/label)
    let xValue = row[config.xAxisColumn];
    if (typeof xValue === 'number') {
      chartPoint[config.xAxisColumn] = isFinite(xValue) ? xValue : null;
    } else if (typeof xValue === 'string') {
      // Si es string numérico, parsea; si no, deja el string
      const parsed = parseFloat(xValue);
      chartPoint[config.xAxisColumn] = isNaN(parsed) ? xValue : parsed;
    } else {
      chartPoint[config.xAxisColumn] = null;
    }

    // Set Y-axis values (numeric data)
    config.yAxisColumns.forEach(column => {
      const value = row[column];
      let numValue: number | null = null;
      if (typeof value === 'number') {
        numValue = isFinite(value) ? value : null;
      } else if (typeof value === 'string') {
        const parsed = parseFloat(value);
        numValue = isFinite(parsed) ? parsed : null;
      }
      chartPoint[column] = numValue;
    });

    return chartPoint;
  });
}

/**
 * Generate chart configuration for Recharts
 */
export function generateChartConfig(yAxisColumns: string[]) {
  const chartConfig: { [key: string]: { label: string; color: string } } = {};
  
  yAxisColumns.forEach((column, index) => {
    chartConfig[column] = {
      label: formatColumnLabel(column),
      color: `var(--chart-${(index % 5) + 1})`
    };
  });
  
  return chartConfig;
}

/**
 * Format column name to human-readable label
 */
export function formatColumnLabel(columnName: string): string {
  return columnName
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/\b\w/g, l => l.toUpperCase())
    .trim();
}

/**
 * Validate chart configuration
 */
export function validateChartConfig(config: ChartConfig): string | null {
  if (!config.tableName) {
    return "Table name is required";
  }
  
  if (!config.xAxisColumn) {
    return "X-axis column is required";
  }
  
  if (!config.yAxisColumns || config.yAxisColumns.length === 0) {
    return "At least one Y-axis column is required";
  }
  
  return null;
}
