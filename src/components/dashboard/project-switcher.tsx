"use client"

import { ChevronsUpDown, LayoutDashboard } from "lucide-react"
import * as React from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  // DropdownMenuShortcut,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useProjectStore } from '@/lib/store/projectStore'
import { project } from "@/types/project"
import { Project } from "@prisma/client"
import { useRouter } from "next/navigation"

interface ProjectSwitcherProps {
  projectList: project[];
}
export function ProjectSwitcher({
  projectList,
}: ProjectSwitcherProps) {

  const { isMobile } = useSidebar()
  const [activeProject, setActiveProject] = React.useState<Project | undefined>(undefined);
  const router = useRouter()

  const availableProjects = projectList.filter(
    (project): project is Project => typeof project.id === "string" && typeof project.title === "string" && project.dbSchema !== null
  );

  const foundProject = React.useCallback(
    (id: string | undefined) =>
      availableProjects.find(
        (project): project is Project => project.id === id && typeof project.id === "string"
      ),
    [availableProjects]
  );

  function switchProject(id: string | undefined){
    setActiveProject(foundProject(id))
    if (id) {
      router.push(`/projects/${id}/dashboard`)
    }
  }

  const projectId = useProjectStore((state) => state.projectData?.id);

  React.useEffect(() => {
    setActiveProject(foundProject(projectId));
  }, [availableProjects, projectId, foundProject]);

  if (!activeProject) {
    return null
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <LayoutDashboard className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{activeProject.title}</span>
                {/* <span className="truncate text-xs">{activeProject.userId}</span> */}
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs">
              Projects
            </DropdownMenuLabel>
            {availableProjects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                onClick={() => switchProject(project.id)}
                className="gap-2 p-2"
              >
                {/* <div className="flex size-6 items-center justify-center rounded-md border">
                  <team.logo className="size-3.5 shrink-0" />
                </div> */}
                {project.title}
              </DropdownMenuItem>
            ))}
            {/* <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 p-2">
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <Plus className="size-4" />
              </div>
              <div className="text-muted-foreground font-medium">Add project</div>
            </DropdownMenuItem> */}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
