import { getProjectWithConnections, getUserProjects, getProjectSchema } from "@/app/actions/project"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import DashboardContent from "@/components/dashboard/dashboard-content"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import {
  SidebarProvider
} from "@/components/ui/sidebar"
import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const session = await auth()
  if (!session) redirect("/login");

  // Get the projectId from params and fetch the project schema
  const { projectId } = await params;
  const { schema } = await getProjectSchema(projectId)

  // Check if the user is authenticated and if they have access to the project
  const userProjectResult = session.user && await getProjectWithConnections(projectId, session.user.id)
  
  if (session.user) {
    if (!userProjectResult || !userProjectResult.success || !userProjectResult.data) {
      return <>Not found</> // Todo: Create a NotFound page
    }
  }

  const userProject = userProjectResult?.success ? userProjectResult.data : null;
  
  // Prepare the project data to be passed to client components
  if (!userProject?.userId) {
    throw new Error("Project userId is missing");
  }

  // Fetch all projects for the authenticated user
  const projectsResult = session.user ? await getUserProjects(session.user.id) : null
  const rawProjectList = projectsResult?.success ? projectsResult.data : []
  
  // Convert to match project interface expected by AppSidebar (simplified)
  const projectList = (rawProjectList || []).map((p) => ({
    id: p.id,
    userId: p.userId,
    title: p.title,
    description: p.description,
    isPublic: p.isPublic,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  const projectData = {
    id: userProject.id,
    userId: userProject.userId,
    title: userProject.title,
    description: userProject.description,
    dbSchema: schema,
    lastIntrospectionAt: userProject.updatedAt, // Using updatedAt as fallback
    updatedAt: userProject.updatedAt,
    isPublic: userProject.isPublic,
    widgets: [], // Simplified for dashboard
  }
  
  return (
    <div id="dashboard-root">
      <ProjectDataProvider initialProjectData={projectData}>
        <SidebarProvider>
          <AppSidebar variant="floating" projectList={projectList}/>
          <DashboardContent/>
        </SidebarProvider>
      </ProjectDataProvider>
    </div>
  )
}
