import { GetProject, GetUserProjects } from "@/app/actions/project/crudProjects"
import { getProjectSchema } from "@/app/actions/project/getProjectSchema"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import DashboardContent from "@/components/dashboard/dashboard-content"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import {
  SidebarProvider
} from "@/components/ui/sidebar"
import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"

export default async function Page({ params }: { params: { projectId: string } }) {
  const session = await auth()
  if (!session) redirect("/login");

  // Get the projectId from params and fetch the project schema
  const { projectId } =await params;
  const { schema } = await getProjectSchema(projectId)

  // Check if the user is authenticated and if they have access to the project
  const userProject = session.user && await GetProject(projectId)
  if (session.user) {
    if (!userProject || userProject?.userId !== session.user.id) return <>Not found</> // Todo: Create a NotFound page
  }

  // Prepare the project data to be passed to client components
  if (!userProject?.userId) {
    throw new Error("Project userId is missing");
  }

  // Fetch all projects for the authenticated user
  const projectList = session.user ? (await GetUserProjects(session.user.id)) ?? [] : []

  const projectData = {
    id: userProject.id,
    userId: userProject.userId,
    title: userProject.title,
    description: userProject.description,
    dbSchema: schema,
    lastIntrospectionAt: userProject.lastIntrospectionAt,
    updatedAt: userProject.updatedAt,
    isPublic: userProject.isPublic,
    widgets: userProject.widgets || [],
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
