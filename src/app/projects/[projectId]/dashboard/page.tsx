import { getProjectSchema, getProjectWithConnections, getUserProjects } from "@/app/actions/project"
import DashboardLayout from "@/components/dashboard/layouts/dashboardLayout"
import { AppSidebar } from "@/components/dashboard/navigation/appSidebar"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import {
  SidebarProvider
} from "@/components/ui/sidebar"
import { auth } from "@/lib/auth/auth"
import type { Connection } from "@/types/dashboard/shared"
import { redirect } from "next/navigation"

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const session = await auth()
  if (!session) redirect("/login");
  
  // Validate authentication and user ID
  if (!session?.user?.id) {
    throw new Error('User ID not found in session');
  }
  
  const userId = session.user.id; // Safe to extract after validation

  // Get the projectId from params and fetch the project schema
  const { projectId } = await params;
  const schemaResult = await getProjectSchema(projectId);
  const schema = schemaResult.success ? schemaResult.schema : null;

  // Log schema info for debugging
  console.log('Dashboard Schema Debug:', {
    projectId,
    schemaResult: {
      success: schemaResult.success,
      hasSchema: !!schemaResult.schema,
      error: schemaResult.error,
      schemaKeys: schemaResult.success && schemaResult.schema ? Object.keys(schemaResult.schema) : []
    }
  });

  // Check if the user is authenticated and if they have access to the project
  const projectResult = await getProjectWithConnections(projectId, userId)
  if (!projectResult || !projectResult.success || !projectResult.data) {
    return <>Not found</> // Todo: Create a NotFound page
  }

  const userProject = projectResult.data;

  // Fetch all projects for the authenticated user
  const projectListResult = await getUserProjects(userId);
  const projectList = projectListResult.success && projectListResult.data
    ? projectListResult.data.map(p => ({
        id: p.id,
        userId: p.userId,
        title: p.title,
        description: p.description,
        dbAccess: {}, // Default empty object since this is now in DbConnection
        dbSchema: p.hasIntrospectedSchemas ? { schema: 'available' } : {}, // Use actual schema status
        lastIntrospectionAt: p.lastSchemaIntrospectionAt, // Use the correct field
        isPublic: p.isPublic,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        database: 'default', // Default value for compatibility
        // Additional metadata for better validation
        hasValidatedConnections: p.hasValidatedConnections,
        hasIntrospectedSchemas: p.hasIntrospectedSchemas,
        validConnections: p.validConnections,
        totalConnections: p.totalConnections
      }))
    : [];

  // --- FIX: Map databases to connections and strictly type everything ---
  const connections: Connection[] = (userProject.databases || []).map((db) => ({
    id: db.id,
    name: db.title,
    type: 'postgresql', // fallback, adjust if you have type info
    status: db.status === 'inactive' ? 'inactive' : db.status === 'error' ? 'error' : 'active',
  }));

  // Build schemas object if schema and at least one connection exist
  const schemas: { [connectionId: string]: { [tableName: string]: import("@/types/dashboard/shared").TableSchema } } = {};
  if (schema && connections.length > 0) {
    schemas[connections[0].id] = schema; // schema ya es { [tableName]: TableSchema }
  }

  const projectData = {
    id: userProject.id,
    userId: userId,
    title: userProject.title,
    description: userProject.description ?? undefined,
    isPublic: userProject.isPublic,
    connections,
    schemas,
    widgets: [], // No widgets in userProject, fallback to empty array
  }
  
  return (
    <div id="dashboard-root">
      <ProjectDataProvider initialProjectData={projectData}>
        <SidebarProvider>
          <AppSidebar variant="floating" projectList={projectList}/>
          <DashboardLayout />
        </SidebarProvider>
      </ProjectDataProvider>
    </div>
  )
}