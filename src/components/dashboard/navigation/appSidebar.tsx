"use client"

import * as React from "react"

import { useProjectData } from "@/components/providers/ProjectDataProvider"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail
} from "@/components/ui/sidebar"
import { useDialogActions } from "@/store/dashboard"
import { project } from "@/types/project"
import { AddWidget } from "./addWidget"
import { ProjectSwitcher } from "../../projectSwitcher"

interface AppSidebarProps {
  projectList: project[];
}

export function AppSidebar({ projectList, ...props }: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
  const projectData = useProjectData(); // Get active project from context
  const { openCreateDialog } = useDialogActions();

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <h1>Vizboard</h1>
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