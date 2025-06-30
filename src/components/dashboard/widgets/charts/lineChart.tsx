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
import { Line, LineChart, CartesianGrid, XAxis, LabelList, Brush } from "recharts";
import {useState} from 'react';
import { useTheme } from "next-themes";
import { TooltipProps } from "recharts";

interface LineChartWidgetProps {
  data: ChartDataPoint[];
  xAxisColumn: string;
  yAxisColumns: string[];
  className?: string;
}

export function LineChartWidget({ 
  data, 
  xAxisColumn, 
  yAxisColumns
}: LineChartWidgetProps) {

  const { theme } = useTheme();
  const isDark = theme === "dark" || theme === "system";

  const [brushRange, setBrushRange] = useState({ startIndex: 0, endIndex: 9 });

  const handleBrushChange = (range: { startIndex: number; endIndex: number }) => {
    setBrushRange(range);
  };

  const showLabels = (brushRange.endIndex - brushRange.startIndex + 1) <= 11  ;
  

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

  // Custom tooltip content for date formatting
  function CustomChartTooltipContent(props: TooltipProps<string, string>) {
    const { label, payload, ...rest } = props;
    let formattedLabel = label;
    if (typeof label === "string" && /^\d{4}-\d{2}-\d{2}/.test(label)) {
      const date = new Date(label);
      if (!isNaN(date.getTime())) {
        formattedLabel = date.toLocaleString(); // local date + time
      }
    }
    return <ChartTooltipContent {...rest} label={formattedLabel} payload={payload} />;
  }

  return (
    <ChartContainer config={chartConfig}>
      <LineChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false}/>
        <XAxis
          dataKey={xAxisColumn}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value: string | number) => {
            const str = String(value);
            // Regex simple para YYYY-MM-DD
            if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
              const date = new Date(str);
              if (!isNaN(date.getTime())) {
                // Formato local corto (xx/xx/xxxx)
                return date.toLocaleDateString();
              }
            }
            // Si no, trunca a 10 caracteres
            return str.length > 10 ? `${str.slice(0, 10)}...` : str;
          }}
        />
        <ChartTooltip content={<CustomChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Brush 
          dataKey={xAxisColumn} 
          height={20} 
          stroke={isDark ? "oklch(62.3% 0.214 259.815)" : "#F54900"} 
          travellerWidth={6} 
          fill="transparent"
          alwaysShowText={true}
          startIndex={brushRange.startIndex}
          endIndex={brushRange.endIndex}
          onChange={handleBrushChange}
          tickFormatter={(value: string | number) => {
            const str = String(value);
            // Regex simple para YYYY-MM-DD
            if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
              const date = new Date(str);
              if (!isNaN(date.getTime())) {
                // Formato local corto (xx/xx/xxxx)
                return date.toLocaleDateString();
              }
            }
            // Si no, trunca a 10 caracteres
            return str.length > 10 ? `${str.slice(0, 10)}...` : str;
          }}
        />
        {yAxisColumns.map((column) => (
          <Line
            key={column}
            dataKey={column}
            type="monotone"
            stroke={chartConfig[column]?.color}
            strokeWidth={2}
            dot={{ r: 4, fill: chartConfig[column]?.color }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          >
            {showLabels && (
              <LabelList
                position="top"
                offset={12}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: string | number) => {
                  const str = String(value);
                  return str.length > 6 ? `${str.slice(0, 6)}...` : str;
                }}
              />
            )}
          </Line>
        ))}
      </LineChart>
    </ChartContainer>
  );
}
