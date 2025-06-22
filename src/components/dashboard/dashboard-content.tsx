"use client";

import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Separator } from "@/components/ui/separator";
import { useProjectWidgets } from '@/hooks/useProjectWidgets';
import { useSession } from "next-auth/react";
import { SidebarInset, SidebarTrigger } from "../ui/sidebar";
import { UserMenu } from "../userMenu";
import { ConfigDialog } from "./widgets/configDialog";
import { DatatableWidget } from "./widgets/datatable/datatableWidget";

export default function DashboardContent() {
  const projectData = useProjectData();
  const { data: session } = useSession();
  const { widgets, isLoading, error } = useProjectWidgets(projectData.id);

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
      <div className="grid grid-cols-3 gap-4 p-4 mt-4 overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {widgets.map((widget: any, index: number) =>
          widget.type === "datatable" ? (
            <div key={index} className="min-w-0 col-span-3">
              <DatatableWidget widget={widget} />
            </div>
          ) : null
        )}
      </div>
      
      {/* Widget Configuration Dialog */}
      <ConfigDialog />
    </SidebarInset>
  );
}