import { getProjectSchema, getProjectWithConnections, getUserProjects } from "@/app/actions/project"
import DashboardLayout from "@/components/dashboard/layouts/dashboardLayout"
import { AppSidebar } from "@/components/app-sidebar"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import {
  SidebarProvider
} from "@/components/ui/sidebar"
import { auth } from "@/lib/auth/auth"
import type { Connection } from "@/types/dashboard/shared"
import type { TableSchema } from "@/types/dashboard/shared";
import { redirect } from "next/navigation"
import { useDialogActions } from "@/store/dashboard/widgetDialogStore"
import { useMemo } from "react"
import DashboardSidebarClient from "@/components/dashboard/DashboardSidebarClient"
import ClientTopNavWrapper from '@/components/ClientTopNavWrapper';

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const session = await auth()
  if (!session) redirect("/login");
  if (!session?.user?.id) {
    throw new Error('User ID not found in session');
  }
  
  const userId = session.user.id;

  // Get the projectId from params and fetch the project schema
  const { projectId } = await params;
  const schemaResult = await getProjectSchema(projectId);
  const schema = schemaResult.success ? schemaResult.schema : null;

  // Log schema info for debugging
  // console.log('Dashboard Schema Debug:', {
  //   projectId,
  //   schemaResult: {
  //     success: schemaResult.success,
  //     hasSchema: !!schemaResult.schema,
  //     error: schemaResult.error,
  //     schemaKeys: schemaResult.success && schemaResult.schema ? Object.keys(schemaResult.schema) : []
  //   }
  // });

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
        dbAccess: {},
        dbSchema: p.hasIntrospectedSchemas ? { schema: 'available' } : {},
        lastIntrospectionAt: p.lastSchemaIntrospectionAt,
        isPublic: p.isPublic,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        database: 'default',
        // Additional metadata for better validation
        hasValidatedConnections: p.hasValidatedConnections,
        hasIntrospectedSchemas: p.hasIntrospectedSchemas,
        validConnections: p.validConnections,
        totalConnections: p.totalConnections
      }))
    : [];

  
  // const connections: Connection[] = (userProject.databases || []).map((db) => ({
  //   id: db.id,
  //   name: db.title,
  //   type: 'postgresql', // fallback, adjust if you have type info
  //   status: db.status === 'inactive' ? 'inactive' : db.status === 'error' ? 'error' : 'active',
  // }));

  // Using explicit mapping from backend status to frontend Connection type:
  const connections: Connection[] = (userProject.databases || []).map((db) => ({
    id: db.id,
    name: db.title,
    type: 'postgresql', // valeur par défaut, à ajuster si tu as le type réel
    status: db.status === 'valid' ? 'active' : db.status === 'invalid' ? 'error' : 'inactive',
  }));

  // Build schemas object if schema and at least one connection exist
  const schemas: { [connectionId: string]: { [tableName: string]: TableSchema } } = {};
  if (schema && connections.length > 0) {
    schemas[connections[0].id] = schema;
  }

  const projectData = {
    id: userProject.id,
    userId: userId,
    title: userProject.title,
    description: userProject.description ?? undefined,
    isPublic: userProject.isPublic,
    connections,
    schemas,
    widgets: [],
  }

  return (
    <ProjectDataProvider initialProjectData={projectData}>
      <SidebarProvider>
        <ClientTopNavWrapper showSidebarTrigger={true} />
        <div className="flex min-h-screen">
          <DashboardSidebarClient
            visualizations={[]}
          />
          <div className="flex-1">
            <DashboardLayout />
          </div>
        </div>
      </SidebarProvider>
    </ProjectDataProvider>
  )
}