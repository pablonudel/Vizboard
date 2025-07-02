import prisma from "@/lib/db/prisma"
import PublicDashboardLayout from "@/components/dashboard/layouts/PublicDashboardLayout"
import { ProjectDataProvider } from "@/components/providers/ProjectDataProvider"
import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema"

export default async function Page(props: { params: { idPublic: string } }) {
	const params = await props.params
	const { idPublic } = params

	// Buscar el proyecto por idPublic y asegurarse que sea público
	const project = await prisma.project.findUnique({
		where: { idPublic },
		include: {
			dbconnections: true,
			widgets: true,
		},
	})

	if (!project || !project.isPublic) {
		return <>Not found or not public</> // Todo: Create a NotFound page
	}

	// Construir projectData (ajusta según tus necesidades)
	const connections = project.dbconnections.map((db) => ({
		id: db.id,
		name: db.name || db.title, // Asegura compatibilidad
		title: db.title, // Para badge en widgets
		type: db.type, // Si usas el tipo en el badge
		status: db.isValid ? "active" : "inactive",
	}))

	// Obtener schemas para todas las conexiones del proyecto
	const schemas: Record<string, any> = {}
	for (const db of project.dbconnections) {
		try {
			const schema = await getOrCreateDbSchema(db.id)
			schemas[db.id] =
				schema && typeof schema === "object" && schema.tables
					? schema.tables
					: {}
		} catch (e) {
			schemas[db.id] = {}
		}
	}

	const projectData = {
		id: project.id,
		userId: project.userId,
		title: project.title,
		description: project.description ?? undefined,
		isPublic: project.isPublic,
		idPublic: project.idPublic,
		connections,
		schemas, // Ahora incluye los schemas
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
