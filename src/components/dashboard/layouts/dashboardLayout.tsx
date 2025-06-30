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
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { useSidebar } from "@/components/ui/sidebar"

export default function DashboardContent() {
  const projectData = useProjectData();
  const { data: session } = useSession();
  const { widgets, orderedWidgetIds, isLoading, error } = useProjectWidgets(projectData.id);
  const { state: sidebarState } = useSidebar();
  // Sidebar width: 16rem (open), 3rem (collapsed)
  const sidebarWidth = sidebarState === "collapsed" ? "3rem" : "16rem";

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
    <>
      {/* Floating sidebar collapse button */}
      <div
        className="fixed z-[12000]"
        style={{
          top: "5.5rem", // further below the topnav
          left: `calc(${sidebarWidth} + 0.5rem)`, // a bit to the right of the sidebar
          transition: "left 0.2s linear", // match sidebar animation
        }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger
              className="p-2 rounded-full bg-background border border-border shadow-lg hover:bg-muted transition-colors text-muted-foreground"
              size="icon"
            />
          </TooltipTrigger>
          <TooltipContent side="right" align="center">
            Collapse sidebar
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="grid grid-cols-4 gap-4 p-4 mt-16 overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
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
        <ConfigDialog />
      </div>
    </>
  );
}