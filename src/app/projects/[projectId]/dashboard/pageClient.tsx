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

import {
	normalizeConnection,
	normalizeWidget,
	schemaToTablesMap,
} from "@/lib/adapters/prisma"
import type { JsonValue } from "@prisma/client/runtime/library"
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
				// userProject typings from the API may omit some fields; coerce safely
				widgets: (Array.isArray(upRec.widgets) ? upRec.widgets : []).map(
					(w: unknown) => normalizeWidget(w)
				),
				orderedWidgetIds:
					userProject.orderedWidgetIds ??
					(userProject.orderedWidgetIds as string[]) ??
					[],
			})
			setProjectList(
				projectListResult.success && Array.isArray(projectListResult.data)
					? projectListResult.data.map((pRec: unknown) => {
							const p = pRec as Record<string, unknown>
							const dbs = Array.isArray(p.databases) ? p.databases : []
							return {
								id: String(p.id),
								userId: user.id,
								title: String(p.title ?? ""),
								description: (p.description as string) ?? undefined,
								// provide minimal ProjectData fields so the sidebar & consumers don't fail
								connections: dbs.map((db: unknown) => normalizeConnection(db)),
								schemas: {},
								// Normalize widgets defensively
								widgets: (() => {
									const maybe = p.widgets
									if (!Array.isArray(maybe)) return []
									return maybe.map((w: unknown) => normalizeWidget(w))
								})(),
								orderedWidgetIds:
									(Array.isArray(p.orderedWidgetIds)
										? (p.orderedWidgetIds as string[])
										: []) ?? [],
								dbAccess: {},
								dbSchema: p.hasIntrospectedSchemas
									? { schema: "available" }
									: {},
								lastIntrospectionAt: undefined,
								isPublic: Boolean(p.isPublic),
								createdAt: p.createdAt
									? new Date(String(p.createdAt))
									: undefined,
								updatedAt: p.updatedAt
									? new Date(String(p.updatedAt))
									: undefined,
								database: String(p.database ?? "default"),
								hasValidatedConnections: Boolean(p.hasValidatedConnections),
								hasIntrospectedSchemas: Boolean(p.hasIntrospectedSchemas),
								validConnections:
									typeof p.validConnections === "number"
										? (p.validConnections as number)
										: undefined,
								totalConnections:
									typeof p.totalConnections === "number"
										? (p.totalConnections as number)
										: dbs.length,
							}
					  })
					: []
			)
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
					{/* Map our internal ProjectListItem[] to the `project` shape expected by AppSidebar */}
					<AppSidebar
						projectList={projectList.map((p) => ({
							id: p.id,
							userId: p.userId,
							title: p.title,
							description: p.description ?? null,
							// Boundary cast: values here come from an external API/store and
							// are loosely-typed JSON-like shapes. We perform minimal runtime
							// coercion and then cast through `unknown` to satisfy the
							// `JsonValue` type from Prisma. This is a small, explicit
							// boundary and is safe because callers treat these fields as
							// JSON blobs or optional dates only.
							dbAccess: (p.dbAccess ?? {}) as unknown as JsonValue,
							dbSchema: (p.dbSchema ?? {}) as unknown as JsonValue,
							// lastIntrospectionAt may be a string/date/null from the store;
							// cast via unknown after runtime checks elsewhere.
							lastIntrospectionAt:
								p.lastIntrospectionAt as unknown as Date | null,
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
