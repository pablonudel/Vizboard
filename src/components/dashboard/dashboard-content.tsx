"use client";

import { Separator } from "@/components/ui/separator";
import { useProjectStore } from '@/lib/store/projectStore';
import { useSession } from "next-auth/react";
import { SidebarInset, SidebarTrigger } from "../ui/sidebar";
import { UserMenu } from "../userMenu";
import { DatatableWidget } from "./widgets/datatable/datatableWidget";

export default function DashboardContent() {
  const projectData = useProjectStore((state) => state.projectData);
  const { data: session } = useSession();

  if (!projectData) {
    return <div>Loading project data...</div>;
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center justify-between w-full gap-2 px-4">
          <div className="flex items-center">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            {projectData.title}
          </div>
          <UserMenu User={session?.user} />
        </div>
      </header>
      <div className="grid grid-cols-3 gap-4 p-4 mt-4">
        {projectData.widgets.map((widget, index) =>
          widget.type === "datatable" && (
            <DatatableWidget key={index} widget={widget}/>
          )
        )}
      </div>
    </SidebarInset>
  )
}