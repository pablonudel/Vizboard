"use client"

import {
	getProjectSchema,
	getProjectWithConnections,
	getUserProjects,
} from "@/app/actions/project"
import DashboardLayout from "@/components/dashboard/layouts/dashboardLayout"
import { AppSidebar } from "@/components/dashboard/navigation/appSidebar"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { Loading } from "@/components/ui/loading"
import { SidebarProvider } from "@/components/ui/sidebar"
import type { User } from "@prisma/client"
import { notFound, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import type {
	Connection,
	ProjectData,
	TableSchema,
} from "@/types/dashboard/shared"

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

export default function DashboardClient({
	projectId,
	user,
}: {
	projectId: string
	user: User
}) {
	const { data: session, status } = useSession()
	const router = useRouter()
	const [loading, setLoading] = useState(true)
	const [projectData, setProjectData] = useState<ProjectData | null>(null)
	const [projectList, setProjectList] = useState<ProjectListItem[]>([])
	const [isNotFound, setIsNotFound] = useState(false)

	useEffect(() => {
		if (status === "loading") return
		if (!session) {
			router.push("/")
			return
		}

		Promise.all([
			getProjectSchema(projectId),
			getProjectWithConnections(projectId, user.id),
			getUserProjects(user.id),
		]).then(([schemaResult, projectResult, projectListResult]) => {
			if (!projectResult || !projectResult.success || !projectResult.data) {
				setIsNotFound(true)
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
				userId: user.id,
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
							userId: user.id,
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
	if (isNotFound || !projectData) return notFound()

	return (
		<div id='dashboard-root'>
			<ProjectDataProvider initialProjectData={projectData}>
				<SidebarProvider>
					<AppSidebar
						projectList={projectList}
						activeProjectId={projectData.id}
					/>
					<DashboardLayout user={user} />
				</SidebarProvider>
			</ProjectDataProvider>
		</div>
	)
}
