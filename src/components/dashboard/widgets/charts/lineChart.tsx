'use client';

import React from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { ChartDataPoint } from '@/types/dashboard/charts';

interface LineChartWidgetProps {
  data: ChartDataPoint[];
  title?: string;
  description?: string;
  xAxisKey: string;
  yAxisKey: string;
  className?: string;
}

export function LineChartWidget({
  data,
  title = 'Line Chart',
  description,
  xAxisKey,
  yAxisKey,
  className
}: LineChartWidgetProps) {
  const chartConfig = {
    [yAxisKey]: {
      label: yAxisKey,
      color: 'hsl(var(--chart-1))',
    },
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey={xAxisKey}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />
              <Line
                dataKey={yAxisKey}
                type="monotone"
                stroke="var(--color-line)"
                strokeWidth={2}
                dot={{
                  fill: "var(--color-line)",
                }}
                activeDot={{
                  r: 6,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
