import { getProjectWithConnections } from "@/app/actions/project"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { NextRequest, NextResponse } from "next/server"
import { DatabaseSchema } from "@/types/project"

type DBSchema = DatabaseSchema

export async function GET(
	request: NextRequest,
	context: { params: { projectId: string } }
) {
	try {
		// Authentication
		const session = await auth()
		if (!session?.user) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		// Next.js App Router: params puede ser una promesa, así que await si es necesario
		const params =
			context.params && typeof context.params.then === "function"
				? await context.params
				: context.params
		const projectId = params?.projectId
		if (!projectId || typeof projectId !== "string") {
			return NextResponse.json({ error: "Missing projectId" }, { status: 400 })
		}

		// Get project data
		const projectResult = await getProjectWithConnections(
			projectId,
			session.user.id
		)
		if (!projectResult.success || !projectResult.data) {
			return NextResponse.json(
				{ error: projectResult.error || "Project not found" },
				{ status: 404 }
			)
		}

		// Add idPublic and orderedWidgetIds to the project object if not present
		const project = {
			...projectResult.data,
			idPublic: projectResult.data.idPublic ?? null,
			orderedWidgetIds: projectResult.data.orderedWidgetIds ?? [],
		}

		// Get widgets from database
		const widgets = await prisma.widget.findMany({
			where: { projectId: projectId },
		})

		// Get schemas for each valid connection
		const dbconnections = await prisma.dbConnection.findMany({
			where: { projectId, isValid: true },
			select: { id: true, dbSchema: true },
		})
		const schemas: Record<string, DBSchema> = {}
		for (const conn of dbconnections) {
			if (conn.dbSchema) {
				schemas[conn.id] = conn.dbSchema
			}
		}

		// Create a fallback connection from the existing schema
		const connections = project.databases || []

		return NextResponse.json({
			project,
			schemas,
			widgets,
			connections,
			orderedWidgetIds: project.orderedWidgetIds,
		})
	} catch (error) {
		console.error("Dashboard API error:", error)
		return NextResponse.json(
			{
				error: error instanceof Error ? error.message : "Internal server error",
			},
			{ status: 500 }
		)
	}
}
