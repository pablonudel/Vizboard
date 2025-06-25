"use client";

import { DatatableWidget } from "@/components/dashboard/widgets/datatable/datatableWidget";
import { ConfigDialog } from "@/components/dashboard/widgets/shared";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/userMenu";
import { useProjectWidgets } from '@/hooks/dashboard';
import { useSession } from "next-auth/react";
import { useMemo } from "react";
import IntegratedDatatableWidget from "@/components/dashboard/widgets/integratedDatatable/integratedDatatableWidget";
import { ChartWidget } from "@/components/dashboard/widgets/charts/chartWidget";

export default function DashboardContent() {
  const projectData = useProjectData();
  const { data: session } = useSession();
  const { widgets, orderedWidgetIds, isLoading, error } = useProjectWidgets(projectData.id);

  // Ordenar widgets según orderedWidgetIds del hook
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
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center justify-between w-full gap-2 px-4">
          <div className="flex items-center gap-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <span className="font-bold text-lg">{projectData.title}</span>
          </div>
          <UserMenu User={session?.user} />
        </div>
      </header>
      <div className="grid grid-cols-4 gap-4 p-4 mt-4 overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {orderedWidgets.map((widget: any) => {
          if (widget.type === "datatable") {
            return (
              <div key={widget.id} className="min-w-0 col-span-4">
                <DatatableWidget widget={widget} />
              </div>
            );
          } else if (widget.type === "Integrated DataTable") {
            return (
              <div key={widget.id} className="min-w-0 col-span-4">
                <IntegratedDatatableWidget config={widget.configs} widget={widget} />
              </div>
            );
          } else if (widget.type === "Charts" || widget.type === "Line") {
            return (
              <div key={widget.id} className="min-w-0 col-span-4 xl:col-span-2">
                <ChartWidget widget={widget} />
              </div>
            );
          }
          return null;
        })}
      </div>
      <ConfigDialog />
    </SidebarInset>
  );
}