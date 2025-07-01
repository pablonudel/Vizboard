"use client";

import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTableDataWithSchema } from "@/hooks/useTableDataWithSchema";
import { ChartConfig } from "@/types/dashboard/charts";
import { Connection } from "@/types/dashboard/shared";
import { Widget } from "@prisma/client";
import { BarChart3 } from "lucide-react";
import { useMemo } from "react";
import { WidgetSettingsMenu } from "../shared";
import { BarChartWidget } from "./barChart";
import { transformToChartData } from "./utils/dataTransformer";
import { LineChartWidget } from "./lineChart";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

type ChartWidgetConfigs = ChartConfig & { description?: string };

export function ChartWidget({ widget }: { widget: Widget }) {
  const projectData = useProjectData();
  const configs = widget.configs as unknown as ChartWidgetConfigs | undefined;

  // Extract configuration
  const tableName = configs?.tableName || "";
  const connectionId = configs?.connectionId;
  const xAxisColumn = configs?.xAxisColumn || "";
  const yAxisColumns = configs?.yAxisColumns || [];
  const chartType = configs?.chartType || "bar";

  const projectId = projectData?.id;

  // Determine if we should fetch data
  const shouldFetch = Boolean(
    projectId && 
    tableName && 
    xAxisColumn && 
    yAxisColumns.length > 0
  );

  // Prepare hook parameters
  const hookParams: {
    projectId?: string;
    tableName?: string;
    resetKey: string;
    connectionId?: string;
  } = {
    projectId: shouldFetch ? projectId : undefined,
    tableName: shouldFetch ? tableName : undefined,
    resetKey: `${projectId}-${tableName}-${connectionId || 'default'}-chart`,
  };

  if (shouldFetch && connectionId) {
    hookParams.connectionId = connectionId;
  }

  // Fetch data
  const { data, loading, error, refetch } = useTableDataWithSchema(hookParams);

  // Get connection title for display
  const connectionTitle = useMemo(() => {
    const connections = Array.isArray(projectData.connections) ? projectData.connections : [];
    if (!connectionId) {
      return undefined;
    }
    const connection = connections.find((conn: Connection) => conn.id === connectionId);
    return connection?.name;
  }, [connectionId, projectData]);

  // Transform data for chart
  const chartData = useMemo(() => {
    if (!data || !configs) return [];
    return transformToChartData(data as Record<string, unknown>[], configs);
  }, [data, configs]);

  return (
    <Card className="bg-muted/50 border-none rounded-md">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <BarChart3 />
            <span className="font-semibold text-lg">{widget.title}</span>
            {connectionTitle && (
              <Badge variant="secondary" className="ml-2">
                {connectionTitle}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            {widget.description && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" className="p-1 rounded-full hover:bg-muted transition-colors focus:outline-none">
                    <Info className="h-4 w-4 text-primary" />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={8} className="max-w-xs">
                  {widget.description}
                </TooltipContent>
              </Tooltip>
            )}
            <WidgetSettingsMenu widget={widget} onRefresh={refetch} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!shouldFetch && (
          <div className="text-muted-foreground">Chart configuration incomplete.</div>
        )}
        {shouldFetch && (
          <>
            {loading && <div className="text-muted-foreground">Loading chart data...</div>}
            {error && <div className="text-destructive">Error: {error}</div>}
            {!loading && !error && chartData && (
              <>
                {chartType === "Bar" && (
                  <BarChartWidget
                    data={chartData}
                    xAxisColumn={xAxisColumn}
                    yAxisColumns={yAxisColumns}
                  />
                )}
                {chartType === "Line" && (
                  <LineChartWidget
                    data={chartData}
                    xAxisKey={xAxisColumn}
                    yAxisKeys={yAxisColumns}
                    title={widget.title}
                    description={widget.description}
                  />
                )}
                {!["Bar", "Line"].includes(chartType) && (
                  <div className="text-muted-foreground">
                    Chart type &quot;{chartType}&quot; is not supported yet.
                  </div>
                )}
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
