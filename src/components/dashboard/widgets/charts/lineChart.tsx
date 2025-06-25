'use client';

import React, { useMemo } from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, CartesianGrid, Tooltip, Legend, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { ChartDataPoint } from '@/types/dashboard/charts';
import { generateChartConfig } from './utils/dataTransformer';

interface LineChartWidgetProps {
  data: ChartDataPoint[];
  title?: string;
  description?: string;
  xAxisKey: string;
  yAxisKeys: string[];
  className?: string;
  showYAxis?: boolean; // NEW: allow toggling Y axis
}

function formatXAxisTick(value: string | number): string {
  // Format as date MM/DD/YY if within last year, else MM/DD/YYYY
  const now = new Date();
  let d: Date | null = null;
  if (typeof value === 'string' && !isNaN(Date.parse(value))) {
    d = new Date(value);
  } else if (typeof value === 'number' && value > 1000000000) {
    d = new Date(value);
  }
  if (d) {
    const isRecent = Math.abs(now.getFullYear() - d.getFullYear()) < 1;
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${isRecent ? String(d.getFullYear()).slice(-2) : d.getFullYear()}`;
  }
  if (typeof value === 'string') {
    return value.length > 10 ? `${value.substring(0, 8)}...` : value;
  }
  return String(value);
}

// Tooltip content type
interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number | string; name: string }[];
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload || !payload.length) return null;
  // Try to format label as date if possible
  const formattedLabel = formatXAxisTick(label ?? '');
  return (
    <div style={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', padding: 8 }}>
      <div style={{ fontWeight: 600 }}>{formattedLabel}</div>
      {label !== formattedLabel && (
        <div style={{ fontSize: 11, color: '#888' }}>Raw: {String(label)}</div>
      )}
      <hr style={{ margin: '4px 0' }} />
      {payload.map((entry, i) => (
        <div key={i}>
          <span style={{ color: '#888' }}>{entry.name}: </span>
          <span>{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export function LineChartWidget({
  data,
  xAxisKey,
  yAxisKeys,
  showYAxis = false,
}: LineChartWidgetProps) {
  const chartConfig = generateChartConfig(yAxisKeys);

  // Dynamically calculate left margin based on the longest Y label, adjusting for Card padding
  const CARD_HORIZONTAL_PADDING = 16; // Adjust if your Card uses a different padding
  const maxLabelWidth = useMemo(() => {
    if (!data || data.length === 0 || !yAxisKeys.length) return 20;
    const allValues = data.flatMap(d => yAxisKeys.map(key => d[key]));
    const maxLabel = Math.max(...allValues.map(v => (typeof v === 'number' ? v : 0)));
    // Estimate width: 8px per digit + 12px padding, minus Card padding
    return Math.max(String(maxLabel).length * 3 + 12 - CARD_HORIZONTAL_PADDING, 8);
  }, [data, yAxisKeys]);

  return (
    <ChartContainer config={chartConfig}>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: maxLabelWidth, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground)/20%)" />
          <XAxis 
            dataKey={xAxisKey}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatXAxisTick}
          />
          {showYAxis && (
            <YAxis
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => Number.isInteger(value) ? value : value.toFixed(2)}
            />
          )}
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={(value) => chartConfig[value]?.label || value}
          />
          {yAxisKeys.map((key) => (
            <Line
              key={key}
              dataKey={key}
              type="monotone"
              stroke={chartConfig[key]?.color}
              strokeWidth={2}
              dot={{ r: 4, fill: chartConfig[key]?.color }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}