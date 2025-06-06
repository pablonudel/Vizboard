import { GetAllProjects } from "@/app/actions/project/getAllProjects"
import { GetProject } from "@/app/actions/project/getProject"
import { getProjectSchema } from "@/app/actions/project/getProjectSchema"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { UserMenu } from "@/components/userMenu"
import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"

export default async function Page({ params }: { params: { projectId: string } }) {
  const session = await auth()
  if (!session) redirect("/login");

  // Get the projectId from params and fetch the project schema
  const { projectId } =await params;
  const { schema } = await getProjectSchema(projectId)

  console.log(schema);

  // Check if the user is authenticated and if they have access to the project
  const userProject = session.user && await GetProject(projectId)
  if (session.user) {
    if (!userProject || userProject?.userId !== session.user.id) return <>Not found</> // Todo: Create a NotFound page
  }

  // Fetch all projects for the authenticated user
  const projectList = session.user ? (await GetAllProjects(session.user.id)) ?? [] : []

  // Prepare the project data to be passed to client components
  const projectData = {
    id: userProject?.id,
    userId: userProject?.userId,
    title: userProject?.title,
    description: userProject?.description,
    dbSchema: schema,
    lastIntrospectionAt: userProject?.lastIntrospectionAt,
    updatedAt: userProject?.updatedAt,
    isPublic: userProject?.isPublic,
    widgets: userProject?.widgets || [],
  }
  
  return (
    <SidebarProvider>
      <AppSidebar variant="floating" projectList={projectList} projectId={projectData.id}/>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center justify-between w-full gap-2 px-4">
            <div className="flex items-center">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              {userProject?.title}
            </div>
            <UserMenu User={session.user} />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {/* <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" /> */}
          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
            <div className="bg-muted/50 aspect-video rounded-xl" />
            <div className="bg-muted/50 aspect-video rounded-xl" />
            <div className="bg-muted/50 aspect-video rounded-xl" />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
