"use client"

import * as React from "react"

import { ProjectSwitcher } from "@/components/dashboard/project-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail
} from "@/components/ui/sidebar"
import { useWidgetDialog } from "@/lib/hooks/useWidgetDialog"
import { project } from "@/types/project"
import { AddWidget } from "./add-widget"
import { ConfigDialog } from "./widgets/configDialog"

interface AppSidebarProps {
  projectList: project[];
}

export function AppSidebar({ projectList, ...props }: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
  const { 
    isDialogOpen, 
    selectedItem, 
    handleItemClick, 
    closeDialog, 
    handleSave 
  } = useWidgetDialog();

  return (
    <Sidebar {...props}>
      Vizboard
      <SidebarHeader>
        <ProjectSwitcher projectList={ projectList }/>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <AddWidget onItemClick={handleItemClick}/>
        <ConfigDialog
          isOpen={isDialogOpen}
          selectedItem={selectedItem}
          onClose={closeDialog}
          onSave={handleSave}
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
