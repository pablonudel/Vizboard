import prisma from "@/lib/db/prisma"
import PublicDashboardLayout from "@/components/dashboard/layouts/PublicDashboardLayout"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema"
import { notFound } from "next/navigation"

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

	if (!project) {
		return notFound()
	}

	// Only keep valid connections
	const validDbConnections = project.dbconnections.filter((db) => db.isValid)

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

	if (
		!project ||
		!project.isPublic ||
		validDbConnections.length === 0 ||
		validSchemasCount === 0
	) {
		return notFound()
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
