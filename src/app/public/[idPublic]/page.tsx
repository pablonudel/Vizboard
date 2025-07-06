import prisma from "@/lib/db/prisma"
import PublicDashboardLayout from "@/components/dashboard/layouts/PublicDashboardLayout"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema"

export default async function Page(props: { params: { idPublic: string } }) {
	const params = await props.params
	const { idPublic } = params

	const project = await prisma.project.findUnique({
		where: { idPublic },
		include: {
			dbconnections: true,
			widgets: true,
		},
	})

	if (!project || !project.isPublic) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				Not found or not public
			</div>
		)
	}

	// Only keep valid connections
	const validDbConnections = project.dbconnections.filter((db) => db.isValid)

	if (validDbConnections.length === 0) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				No valid database connections available for this public dashboard.
			</div>
		)
	}

	const connections = project.dbconnections.map((db) => ({
		id: db.id,
		name: db.name || db.title,
		title: db.title,
		type: db.type,
		status: db.isValid ? "active" : "inactive",
	}))

	// Only fetch schemas for valid connections
	const schemas: Record<string, unknown> = {}
	let validSchemasCount = 0
	for (const db of validDbConnections) {
		try {
			const schema = await getOrCreateDbSchema(db.id)
			if (
				schema &&
				typeof schema === "object" &&
				Object.keys(schema).length > 0
			) {
				schemas[db.id] = schema.tables ? schema.tables : schema
				validSchemasCount++
			} else {
				schemas[db.id] = {}
			}
		} catch {
			schemas[db.id] = {}
		}
	}

	if (validSchemasCount === 0) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				No valid database schemas could be loaded for this public dashboard.
				Please check the database connections.
			</div>
		)
	}

	const projectData = {
		id: project.id,
		userId: project.userId,
		title: project.title,
		description: project.description ?? undefined,
		isPublic: project.isPublic,
		idPublic: project.idPublic,
		connections,
		schemas,
		widgets: project.widgets,
		orderedWidgetIds: project.orderedWidgetIds,
	}

	return (
		<div id='dashboard-root'>
			<ProjectDataProvider initialProjectData={projectData}>
				<PublicDashboardLayout />
			</ProjectDataProvider>
		</div>
	)
}
