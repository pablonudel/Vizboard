"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
	getProjectSchema,
	getProjectWithConnections,
	getUserProjects,
} from "@/app/actions/project"
import DashboardLayout from "@/components/dashboard/layouts/dashboardLayout"
import { AppSidebar } from "@/components/dashboard/navigation/appSidebar"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Loading } from "@/components/ui/loading"

import type { Connection, ProjectData } from "@/types/dashboard/shared"

// Extended types for project data
type DbSchema = { schema: string } | Record<string, unknown>
type ProjectListItem = ProjectData & {
	dbAccess?: Record<string, unknown>
	dbSchema?: DbSchema
	lastIntrospectionAt?: string
	database?: string
	hasValidatedConnections?: boolean
	hasIntrospectedSchemas?: boolean
	validConnections?: number
	totalConnections?: number
}

import { useSession } from "next-auth/react"

export default function DashboardClient({ projectId }: { projectId: string }) {
	const { data: session, status } = useSession()
	const router = useRouter()
	const [loading, setLoading] = useState(true)
	const [projectData, setProjectData] = useState<ProjectData | null>(null)
	const [projectList, setProjectList] = useState<ProjectListItem[]>([])
	const [notFound, setNotFound] = useState(false)

	useEffect(() => {
		if (status === "loading") return
		if (!session) {
			router.push("/")
			return
		}
		const userId = session.user?.id
		if (!userId) return

		Promise.all([
			getProjectSchema(projectId),
			getProjectWithConnections(projectId, userId),
			getUserProjects(userId),
		]).then(([schemaResult, projectResult, projectListResult]) => {
			if (!projectResult || !projectResult.success || !projectResult.data) {
				setNotFound(true)
				setLoading(false)
				return
			}
			const userProject = projectResult.data
			const schema = schemaResult.success ? schemaResult.schema : null
			const connections: Connection[] = (userProject.databases || []).map(
				(db: Connection) => ({
					id: db.id,
					name: db.title,
					status:
						db.status === "valid"
							? "active"
							: db.status === "invalid"
							? "error"
							: "inactive",
				})
			)
			const schemas: {
				[connectionId: string]: { [tableName: string]: TableSchema }
			} = {}
			if (schema && connections.length > 0) {
				schemas[connections[0].id] = schema
			}
			setProjectData({
				id: userProject.id,
				userId: userId,
				title: userProject.title,
				description: userProject.description ?? undefined,
				isPublic: userProject.isPublic,
				connections,
				schemas,
				widgets: [],
			})
			setProjectList(
				projectListResult.success && projectListResult.data
					? projectListResult.data.map((p: ProjectListItem) => ({
							id: p.id,
							userId: p.userId,
							title: p.title,
							description: p.description,
							dbAccess: {},
							dbSchema: p.hasIntrospectedSchemas ? { schema: "available" } : {},
							lastIntrospectionAt: p.lastSchemaIntrospectionAt,
							isPublic: p.isPublic,
							createdAt: p.createdAt,
							updatedAt: p.updatedAt,
							database: "default",
							hasValidatedConnections: p.hasValidatedConnections,
							hasIntrospectedSchemas: p.hasIntrospectedSchemas,
							validConnections: p.validConnections,
							totalConnections: p.totalConnections,
					  }))
					: []
			)
			setLoading(false)
		})
	}, [session, status, projectId, router])

	if (status === "loading" || loading)
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<Loading text='Loading dashboard...' />
			</div>
		)
	if (notFound)
		return (
			<div className='flex items-center justify-center min-h-screen'>
				Not found
			</div>
		)
	if (!projectData) return null

	return (
		<div id='dashboard-root'>
			<ProjectDataProvider initialProjectData={projectData}>
				<SidebarProvider>
					<AppSidebar
						projectList={projectList}
						activeProjectId={projectData.id}
					/>
					<DashboardLayout />
				</SidebarProvider>
			</ProjectDataProvider>
		</div>
	)
}
