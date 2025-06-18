"use client"

import { AlertCircle, ChevronsUpDown, Database, LayoutDashboard } from "lucide-react"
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
import { project } from "@/types/project"
import { useRouter } from "next/navigation"

interface ProjectSwitcherProps {
  projectList: project[];
  activeProjectId?: string;
}
export function ProjectSwitcher({
  projectList,
  activeProjectId,
}: ProjectSwitcherProps) {

  const { isMobile } = useSidebar()
  const [activeProject, setActiveProject] = React.useState<project | undefined>(undefined);
  const router = useRouter()

  const availableProjects = projectList.filter(
    (project): project is project => typeof project.id === "string" && typeof project.title === "string"
  );

  // Helper function to check if a project has a valid database connection
  const hasValidDatabase = (project: project): boolean => {
    // Debug logging (remove after testing)
    console.log(`[${new Date().toISOString()}] Project validation:`, {
      title: project.title,
      hasIntrospectedSchemas: project.hasIntrospectedSchemas,
      dbSchema: project.dbSchema,
      lastIntrospectionAt: project.lastIntrospectionAt,
      hasValidatedConnections: project.hasValidatedConnections,
      validConnections: project.validConnections,
      updatedAt: project.updatedAt
    });
    
    // Use the computed fields from getUserProjects for more accurate validation
    if (project.hasIntrospectedSchemas !== undefined) {
      return project.hasIntrospectedSchemas;
    }
    
    // Fallback to checking dbSchema and lastIntrospectionAt
    const hasSchema = project.dbSchema && 
      typeof project.dbSchema === 'object' && 
      Object.keys(project.dbSchema).length > 0;
    
    const hasValidIntrospection = project.lastIntrospectionAt && 
      project.lastIntrospectionAt > new Date(0);
    
    return !!(hasSchema || hasValidIntrospection);
  };

  // Separate projects into valid and invalid groups
  const validProjects = availableProjects.filter(hasValidDatabase);
  const invalidProjects = availableProjects.filter(p => !hasValidDatabase(p));

  const foundProject = React.useCallback(
    (id: string | undefined) =>
      availableProjects.find(
        (project): project is project => project.id === id && typeof project.id === "string"
      ),
    [availableProjects]
  );

  function switchProject(id: string | undefined){
    setActiveProject(foundProject(id))
    if (id) {
      router.push(`/projects/${id}/dashboard`)
    }
  }

  React.useEffect(() => {
    setActiveProject(foundProject(activeProjectId));
  }, [availableProjects, activeProjectId, foundProject]);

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
            {/* Valid projects (can be selected) */}
            {validProjects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                onClick={() => switchProject(project.id)}
                className="gap-2 p-2"
              >
                <Database className="size-4 text-green-600" />
                <span>{project.title}</span>
              </DropdownMenuItem>
            ))}
            {/* Invalid projects (disabled) */}
            {invalidProjects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                disabled
                className="gap-2 p-2 opacity-50 cursor-not-allowed"
              >
                <AlertCircle className="size-4 text-amber-600" />
                <span>{project.title}</span>
                <span className="text-xs text-muted-foreground ml-auto">No DB</span>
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