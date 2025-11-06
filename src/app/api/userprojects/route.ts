import { getUserBySession } from "@/app/actions/user/user"
import prisma from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
	try {
		const url = new URL(req.url)
		const userId = url.searchParams.get("userId")
		if (!userId || typeof userId !== "string") {
			return NextResponse.json(
				{ projects: [], error: "Missing userId" },
				{ status: 400 }
			)
		}

		const { user } = await getUserBySession()
		if (!user || user.id !== userId) {
			return NextResponse.json(
				{
					error: "Unauthenticated",
					code: "unauthorized",
					message: "Access not authorized",
				},
				{ status: 401 }
			)
		}

		if (!userId || typeof userId !== "string") {
			return NextResponse.json(
				{ projects: [], error: "Missing userId" },
				{ status: 400 }
			)
		}

		const projects = await prisma.project.findMany({
			where: { userId },
			include: {
				dbconnections: {
					select: {
						id: true,
						title: true,
						isValid: true,
						validationError: true,
						lastIntrospectionAt: true,
						dbSchema: true,
					},
				},
				widgets: {
					select: {
						id: true,
					},
				},
			},
			orderBy: { updatedAt: "desc" },
		})

		const projectsWithStats = projects.map((project) => ({
			...project,
			isPublic: project.isPublic ?? false,
			idPublic: project.idPublic ?? null,
			databases: project.dbconnections.map((conn) => conn.title),
			totalConnections: project.dbconnections.length,
			validConnections: project.dbconnections.filter(
				(conn) => conn.isValid === true
			).length,
			hasValidatedConnections: project.dbconnections.some(
				(conn) => conn.isValid !== null
			),
			lastValidationDate:
				project.dbconnections
					.filter((conn) => conn.lastIntrospectionAt)
					.sort(
						(a, b) =>
							new Date(b.lastIntrospectionAt!).getTime() -
							new Date(a.lastIntrospectionAt!).getTime()
					)[0]?.lastIntrospectionAt || undefined,
			totalSchemas: project.dbconnections.filter(
				(conn) => conn.isValid === true
			).length,
			validSchemas: project.dbconnections.filter(
				(conn) =>
					conn.isValid === true &&
					conn.dbSchema !== null &&
					conn.lastIntrospectionAt !== null
			).length,
			hasIntrospectedSchemas: project.dbconnections.some(
				(conn) => conn.dbSchema !== null && conn.lastIntrospectionAt !== null
			),
			lastSchemaIntrospectionAt:
				project.dbconnections
					.filter((conn) => conn.lastIntrospectionAt && conn.dbSchema !== null)
					.sort(
						(a, b) =>
							new Date(b.lastIntrospectionAt!).getTime() -
							new Date(a.lastIntrospectionAt!).getTime()
					)[0]?.lastIntrospectionAt || undefined,
			widgetCount: project.widgets.length,
		}))

		return NextResponse.json({ projects: projectsWithStats })
	} catch (dbError) {
		console.error("Database error:", dbError)
		return NextResponse.json(
			{ projects: [], error: "Error fetching projects" },
			{ status: 500 }
		)
	}
}

export const runtime = "nodejs"
