"use client";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { ChartDataPoint } from "@/types/dashboard/charts";
import { Bar, BarChart, CartesianGrid, XAxis, LabelList } from "recharts";

interface BarChartWidgetProps {
  data: ChartDataPoint[];
  xAxisColumn: string;
  yAxisColumns: string[];
  className?: string;
}

export function BarChartWidget({ 
  data, 
  xAxisColumn, 
  yAxisColumns, 
  className = "min-h-[300px]" 
}: BarChartWidgetProps) {
  // Generate chart configuration for colors
  const chartConfig: ChartConfig = {};
  yAxisColumns.forEach((column, index) => {
    chartConfig[column] = {
      label: column.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      color: `var(--chart-${(index % 5) + 1})`
    };
  });

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
        No data available for chart
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className={className}>
      <BarChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey={xAxisColumn}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => {
            const str = String(value);
            return str.length > 10 ? `${str.slice(0, 10)}...` : str;
          }}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        {yAxisColumns.map((column, index) => (
          <Bar
            key={column}
            dataKey={column}
            fill={`var(--chart-${(index % 5) + 1})`}
            radius={4}
          >
            <LabelList
                position="top"
                offset={12}
                className="fill-foreground"
                fontSize={12}
              />
          </Bar>
        ))}
      </BarChart>
    </ChartContainer>
  );
}
