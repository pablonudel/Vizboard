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
    chartPoint[config.xAxisColumn] = row[config.xAxisColumn] as string | number;
    
    // Set Y-axis values (numeric data)
    config.yAxisColumns.forEach(column => {
      const value = row[column];
      chartPoint[column] = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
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
