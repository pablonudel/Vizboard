"use client"

import * as React from "react"

import { ProjectSwitcher } from "@/components/dashboard/project-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail
} from "@/components/ui/sidebar"
import { useWidgetDialog } from "@/hooks/useWidgetDialog"
import { AddWidget } from "./add-widget"
import { ConfigDialog } from "./widgets/configDialog"
import { useProjectData } from "@/components/providers/ProjectDataProvider"

interface AppSidebarProps {
  projectList: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export function AppSidebar({ projectList, ...props }: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
  const projectData = useProjectData(); // Get active project from context

  const {
    isDialogOpen,
    selectedItem,
    handleItemClick,
    closeDialog,
  } = useWidgetDialog();

  return (
    <Sidebar {...props}>
      Vizboard
      <SidebarHeader>
        {/* ProjectSwitcher with activeProjectId for highlighting */}
        <ProjectSwitcher projectList={projectList} activeProjectId={projectData?.id} />
      </SidebarHeader>
      <SidebarContent className="px-2">
        <AddWidget onItemClick={handleItemClick} />
        <ConfigDialog
          isOpen={isDialogOpen}
          selectedItem={selectedItem}
          onClose={closeDialog}
        />
        {/* <NavMain items={data.navMain} /> */}
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      {/* <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter> */}
      <SidebarRail />
    </Sidebar>
  )
}
