import prisma from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
	try {
		const body = (await req.json()) || {}
		const projectId = body.projectId

		if (!projectId || typeof projectId !== "string") {
			return NextResponse.json({ error: "Missing projectId" }, { status: 400 })
		}

		const project = await prisma.project.findUnique({
			where: { id: projectId },
			select: {
				widgets: true,
				orderedWidgetIds: true,
				isPublic: true,
				idPublic: true,
			},
		})

		if (!project) {
			return NextResponse.json({ error: "Project not found" }, { status: 404 })
		}

		return NextResponse.json(
			{
				widgets: project.widgets || [],
				orderedWidgetIds: project.orderedWidgetIds || [],
				isPublic: project.isPublic ?? false,
				idPublic: project.idPublic ?? null,
			},
			{ status: 200 }
		)
	} catch (err) {
		console.error("Failed to fetch widgets:", err)
		return NextResponse.json(
			{ error: "Failed to fetch widgets" },
			{ status: 500 }
		)
	}
}

export const runtime = "nodejs"
