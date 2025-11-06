import { getUserBySession } from "@/app/actions/user/user"
import PublicDashboardLayout from "@/components/dashboard/layouts/PublicDashboardLayout"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { normalizeConnection } from "@/lib/adapters/prisma"
import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema"
import prisma from "@/lib/db/prisma"
import type {
	Connection,
	ProjectData,
	TableSchema,
	Widget,
	WidgetConfig,
} from "@/types/dashboard/shared"
import { notFound } from "next/navigation"

export default async function Page(props: {
	params: Promise<{ idPublic: string }>
}) {
	const params = await props.params
	const { idPublic } = params

	const res = await getUserBySession()
	const user = res?.user ? res.user : null

	const project = await prisma.project.findUnique({
		where: { idPublic },
		include: {
			dbconnections: true,
			widgets: true,
		},
	})

	if (!project) {
		return notFound()
	}

	// Only keep valid connections (we'll normalize types below)
	const validDbConnections = project.dbconnections.filter((db) => db.isValid)

	// Only fetch schemas for valid connections
	const schemas: Record<string, { [tableName: string]: TableSchema }> = {}
	let validSchemasCount = 0
	for (const db of validDbConnections) {
		try {
			const schema = await getOrCreateDbSchema(db.id)
			if (
				schema &&
				typeof schema === "object" &&
				Object.keys(schema).length > 0
			) {
				// schema may be { tables: { ... } } or already a tables map
				const maybe = schema as { tables?: unknown }
				if (maybe.tables && typeof maybe.tables === "object") {
					schemas[db.id] = maybe.tables as { [k: string]: TableSchema }
					validSchemasCount++
				} else {
					// assume schema itself is the tables map
					schemas[db.id] = schema as { [k: string]: TableSchema }
					validSchemasCount++
				}
			} else {
				schemas[db.id] = {}
			}
		} catch {
			schemas[db.id] = {}
		}
	}

	// Build normalized connections for ProjectData (ensure required fields exist)
	const connections: Connection[] = project.dbconnections.map((db) => {
		const hasSchema = Boolean(
			schemas[db.id] && Object.keys(schemas[db.id]).length > 0
		)
		// Use the normalizeConnection function to ensure consistent mapping
		return {
			...normalizeConnection(db),
			hasSchema,
		}
	})

	// Normalize widgets to match Widget type (ensure configs is an object)
	const widgets: Widget[] = project.widgets.map((w) => ({
		id: w.id,
		projectId: w.projectId,
		title: w.title,
		description: w.description ?? undefined,
		type: w.type,
		subtype: w.subtype ?? undefined,
		configs: (w.configs ?? {}) as WidgetConfig,
		createdAt: w.createdAt,
		updatedAt: w.updatedAt,
	}))

	if (
		!project ||
		!project.isPublic ||
		validDbConnections.length === 0 ||
		validSchemasCount === 0
	) {
		return notFound()
	}

	const projectData: ProjectData = {
		id: project.id,
		userId: project.userId,
		title: project.title,
		description: project.description ?? undefined,
		isPublic: project.isPublic,
		idPublic: project.idPublic,
		connections,
		schemas,
		widgets,
		orderedWidgetIds: project.orderedWidgetIds,
	}

	return (
		<div id='dashboard-root'>
			<ProjectDataProvider initialProjectData={projectData}>
				<PublicDashboardLayout user={user} />
			</ProjectDataProvider>
		</div>
	)
}
