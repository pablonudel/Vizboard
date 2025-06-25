'use client';

import React from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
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
}

export function LineChartWidget({
  data,
  xAxisKey,
  yAxisKeys,
}: LineChartWidgetProps) {
  const chartConfig = generateChartConfig(yAxisKeys);

  return (
    <ChartContainer config={chartConfig}>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 30, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground)/20%)" />
          <XAxis 
            dataKey={xAxisKey}
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              if (typeof value === 'string') {
                return value.length > 10 ? `${value.substring(0, 8)}...` : value;
              }
              return value;
            }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => Number.isInteger(value) ? value : value.toFixed(2)}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              borderColor: 'hsl(var(--border))',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-md)'
            }}
          />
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