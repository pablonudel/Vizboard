"use client";

import { DatatableWidget } from "@/components/dashboard/widgets/datatable/datatableWidget";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget";
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget";
import { useProjectWidgets } from '@/hooks/dashboard';
import { useMemo } from "react";

export default function PublicDashboardLayout() {
  const projectData = useProjectData();
  const { widgets, orderedWidgetIds, isLoading, error } = useProjectWidgets(projectData.id);

  const orderedWidgets = useMemo(() => {
    if (!orderedWidgetIds || orderedWidgetIds.length === 0) return widgets;
    const widgetMap = Object.fromEntries(widgets.map((w: any) => [w.id, w]));
    return orderedWidgetIds.map((id: string) => widgetMap[id]).filter(Boolean);
  }, [widgets, orderedWidgetIds]);

  if (!projectData) {
    return <div>Loading project data...</div>;
  }
  if (isLoading) {
    return <div>Loading widgets...</div>;
  }
  if (error) {
    return <div>Error loading widgets</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center px-4 border-b">
        <span className="font-bold text-lg">{projectData.title}</span>
      </header>
      <div className="grid grid-cols-2 gap-4 p-4 mt-4 overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        {orderedWidgets.map((widget: any) => {
          if (widget.type === "datatable") {
            return (
              <DatatableWidget widget={widget} key={widget.id}/>
            );
          } else if (widget.type === "Integrated DataTable") {
            return (
              <IntegratedDatatableWidget config={widget.configs} widget={widget} key={widget.id}/>
            );
          } else if (widget.type === "Charts" || widget.type === "Line") {
            return (
              <ChartWidget widget={widget} key={widget.id}/>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
