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

import {
	normalizeConnection,
	normalizeWidget,
	schemaToTablesMap,
} from "@/lib/adapters/prisma"
import type {
	Connection,
	ProjectData,
	TableSchema,
} from "@/types/dashboard/shared"
import type { JsonValue } from "@prisma/client/runtime/library"
import { useSession } from "next-auth/react"

// Extended types for project data (lightweight for listing)
type DbSchema = { schema: string } | Record<string, unknown>
type ProjectListItem = ProjectData & {
	dbAccess?: Record<string, unknown>
	dbSchema?: DbSchema
	lastIntrospectionAt?: Date
	database?: string
	hasValidatedConnections?: boolean
	hasIntrospectedSchemas?: boolean
	validConnections?: number
	totalConnections?: number
	totalSchemas?: number
	validSchemas?: number
	widgetCount?: number
}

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
		])
			.then(([schemaResult, projectResult, projectListResult]) => {
				// DEBUG logs removed — previously logged projectListResult for inspection
				if (!projectResult || !projectResult.success || !projectResult.data) {
					setIsNotFound(true)
					setLoading(false)
					return
				}

				const userProject = projectResult.data
				const schema = schemaResult.success ? schemaResult.schema : null

				// Normalize connections returned from the API/Prisma to the app `Connection` type
				const upRec = userProject as Record<string, unknown>
				const rawDbs = Array.isArray(upRec.databases) ? upRec.databases : []
				const connections: Connection[] = rawDbs.map((db) =>
					normalizeConnection(db)
				)

				// Normalize schema into a connection->tables map
				const schemas: {
					[connectionId: string]: { [tableName: string]: TableSchema }
				} = {}
				if (schema && connections.length > 0) {
					schemas[connections[0].id] = schemaToTablesMap(schema)
				}

				setProjectData({
					id: userProject.id,
					userId: user.id,
					title: userProject.title,
					description: userProject.description ?? undefined,
					isPublic: userProject.isPublic,
					connections,
					schemas,
					widgets: (Array.isArray(upRec.widgets) ? upRec.widgets : []).map(
						(w: unknown) => normalizeWidget(w)
					),
					orderedWidgetIds:
						userProject.orderedWidgetIds ??
						(userProject.orderedWidgetIds as string[]) ??
						[],
				})

				// Build projectList for sidebar: defensively coerce values used by UI
				const list = Array.isArray(projectListResult.data)
					? projectListResult.data.map((pRec: unknown) => {
							const p = (pRec || {}) as Record<string, unknown>
							const dbs = Array.isArray(p.databases) ? p.databases : []

							const validConnections =
								typeof p.validConnections === "number"
									? (p.validConnections as number)
									: 0
							const totalConnections =
								typeof p.totalConnections === "number"
									? (p.totalConnections as number)
									: dbs.length

							const hasIntrospected = Boolean(p.hasIntrospectedSchemas)
							const validSchemas =
								typeof p.validSchemas === "number"
									? (p.validSchemas as number)
									: hasIntrospected
									? 1
									: 0
							const totalSchemas =
								typeof p.totalSchemas === "number"
									? (p.totalSchemas as number)
									: hasIntrospected
									? 1
									: 0

							return {
								id: String(p.id ?? ""),
								userId: user.id,
								title: String(p.title ?? ""),
								description: (p.description as string) ?? undefined,
								connections: dbs.map((db: unknown) => normalizeConnection(db)),
								schemas: {},
								widgets: Array.isArray(p.widgets)
									? (p.widgets as unknown[]).map((w) => normalizeWidget(w))
									: [],
								orderedWidgetIds:
									(Array.isArray(p.orderedWidgetIds)
										? (p.orderedWidgetIds as string[])
										: []) ?? [],
								dbAccess: {},
								dbSchema: hasIntrospected ? { schema: "available" } : {},
								lastIntrospectionAt: p.lastSchemaIntrospectionAt
									? new Date(String(p.lastSchemaIntrospectionAt))
									: p.lastIntrospectionAt
									? new Date(String(p.lastIntrospectionAt))
									: undefined,
								isPublic: Boolean(p.isPublic),
								createdAt: p.createdAt
									? new Date(String(p.createdAt))
									: new Date(),
								updatedAt: p.updatedAt
									? new Date(String(p.updatedAt))
									: new Date(),
								database: String(p.database ?? "default"),
								hasValidatedConnections: Boolean(p.hasValidatedConnections),
								hasIntrospectedSchemas: hasIntrospected,
								validConnections,
								totalConnections,
								validSchemas,
								totalSchemas,
								widgetCount:
									typeof p.widgetCount === "number"
										? (p.widgetCount as number)
										: 0,
							} as ProjectListItem
					  })
					: []

				setProjectList(list)
				setLoading(false)
			})
			.catch((err) => {
				console.error("Error loading projects:", err)
				setLoading(false)
			})
	}, [session, status, projectId, router, user.id])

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
						projectList={projectList.map((p) => ({
							id: p.id,
							userId: p.userId,
							title: p.title,
							description: p.description ?? null,
							dbAccess: (p.dbAccess ?? {}) as unknown as JsonValue,
							dbSchema: (p.dbSchema ?? {}) as unknown as JsonValue,
							lastIntrospectionAt: p.lastIntrospectionAt ?? null,
							isPublic: Boolean(p.isPublic),
							createdAt: p.createdAt ?? new Date(),
							updatedAt: p.updatedAt ?? new Date(),
							database: p.database,
							hasValidatedConnections: p.hasValidatedConnections,
							hasIntrospectedSchemas: p.hasIntrospectedSchemas,
							validConnections: p.validConnections,
							totalConnections: p.totalConnections,
						}))}
						activeProjectId={projectData.id}
					/>
					<DashboardLayout user={user} />
				</SidebarProvider>
			</ProjectDataProvider>
		</div>
	)
}
