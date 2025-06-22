"use client"

import * as React from "react"

import { ProjectSwitcher } from "@/components/dashboard/project-switcher"
import { useProjectData } from "@/components/providers/ProjectDataProvider"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail
} from "@/components/ui/sidebar"
import { useDialogActions } from "@/store/dashboard/widgetDialogStore"
import { project } from "@/types/project"
import { AddWidget } from "./add-widget"

interface AppSidebarProps {
  projectList: project[];
}

export function AppSidebar({ projectList, ...props }: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
  const projectData = useProjectData(); // Get active project from context
  const { openCreateDialog } = useDialogActions();

  return (
    <Sidebar {...props}>
      Vizboard
      <SidebarHeader>
        {/* ProjectSwitcher with activeProjectId for highlighting */}
        <ProjectSwitcher projectList={projectList} activeProjectId={projectData?.id} />
      </SidebarHeader>
      <SidebarContent className="px-2">
        <AddWidget onItemClick={openCreateDialog} />
        {/* ConfigDialog moved to dashboard content */}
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