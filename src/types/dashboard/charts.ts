/**
 * Chart Types - Widget configurations for different chart types
 */

// Base chart configuration
export interface ChartConfig {
  connectionId?: string;
  tableName: string;
  xAxisColumn: string; // Column for X-axis (categories/labels)
  yAxisColumns: string[]; // Columns for Y-axis (values)
  chartType: 'bar' | 'line' | 'area' | 'pie';
  [key: string]: unknown; // Index signature for JsonValue compatibility
}

// Chart data structure for Recharts
export interface ChartDataPoint {
  [key: string]: string | number;
}

// Configuration for chart display
export interface ChartDisplayConfig {
  title: string;
  description?: string;
  showTooltip: boolean;
  showLegend: boolean;
}
