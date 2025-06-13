"use client";

import { ProjectSwitcher } from "@/components/dashboard/project-switcher";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Separator } from "@/components/ui/separator";
import { useProjectWidgets } from '@/hooks/useProjectWidgets';
import { useSession } from "next-auth/react";
import { SidebarInset, SidebarTrigger } from "../ui/sidebar";
import { UserMenu } from "../userMenu";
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

  // projectList should come from context or props. If not, fallback to empty array.
  const projectList = projectData.projectList || [];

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
            {/* ProjectSwitcher for switching projects */}
            <ProjectSwitcher
              projectList={projectList}
              activeProjectId={projectData.id}
            />
            <span className="ml-4 font-bold">{projectData.title}</span>
          </div>
          <UserMenu User={session?.user} />
        </div>
      </header>
      <div className="grid grid-cols-3 gap-4 p-4 mt-4 overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        {widgets.map((widget, index) =>
          widget.type === "datatable" ? (
            <div key={index} className="min-w-0 col-span-3">
              <DatatableWidget widget={widget} />
            </div>
          ) : null
        )}
      </div>
    </SidebarInset>
  );
}