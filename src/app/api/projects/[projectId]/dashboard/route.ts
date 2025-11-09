import { getProjectWithConnections } from "@/app/actions/project"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { DatabaseSchema } from "@/types/project"
import { NextRequest, NextResponse } from "next/server"

type DBSchema = DatabaseSchema

export async function GET(
	request: NextRequest,
	context: { params: Promise<{ projectId: string }> }
) {
	try {
		const session = await auth()
		if (!session?.user) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		const params = await context.params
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
				// conn.dbSchema comes from Prisma as a JsonValue (string | number | boolean | JsonObject | JsonArray)
				// Convert stringified JSON to object, or cast the JsonObject/JsonArray to our DBSchema type.
				let schema: DBSchema | null = null
				if (typeof conn.dbSchema === "string") {
					try {
						schema = JSON.parse(conn.dbSchema) as DBSchema
					} catch {
						// If parsing fails, skip this connection
						continue
					}
				} else if (
					typeof conn.dbSchema === "object" &&
					conn.dbSchema !== null
				) {
					// dbSchema is an object — perform a lightweight runtime check for expected shape
					const maybe = conn.dbSchema as Record<string, unknown>
					if (
						Array.isArray(maybe["tables"]) ||
						Object.prototype.hasOwnProperty.call(maybe, "tables")
					) {
						// runtime shape check passed — cast to DBSchema for TS
						schema = maybe as DBSchema
					}
				}
				if (schema) {
					schemas[conn.id] = schema
				}
			}
		}

		// Create a fallback connection from the existing schema
		const connections = project.databases || []

		return NextResponse.json(
			{
				project,
				schemas,
				widgets,
				connections,
				orderedWidgetIds: project.orderedWidgetIds,
			},
			{ status: 200 }
		)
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
