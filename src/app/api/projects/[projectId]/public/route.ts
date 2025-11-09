import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { nanoid } from "nanoid"
import { NextRequest, NextResponse } from "next/server"

export async function POST(
	req: NextRequest,
	{ params }: { params: Promise<{ projectId: string }> }
) {
	try {
		const session = await auth()
		if (!session || !session.user?.email) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		const { projectId } = await params
		const { public: makePublic } = await req.json()

		// Find the project and check owner
		const project = await prisma.project.findUnique({
			where: { id: projectId },
			include: { dbconnections: true },
		})
		if (!project) {
			return NextResponse.json({ error: "Project not found" }, { status: 404 })
		}
		if (project.userId !== session.user.id) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		// Count valid connections
		const validConnections = project.dbconnections.filter(
			(conn) => conn.isValid === true
		).length

		let isPublic = makePublic
		let idPublic = project.idPublic

		// If there are no valid connections, force private and remove idPublic
		if (validConnections === 0) {
			isPublic = false
			idPublic = null
		} else if (makePublic) {
			// Generate a new idPublic if it doesn't exist or if it needs to be regenerated
			idPublic = nanoid(12)
		} else {
			idPublic = null
		}

		const updated = await prisma.project.update({
			where: { id: projectId },
			data: {
				isPublic,
				idPublic,
			},
			select: { isPublic: true, idPublic: true },
		})

		return NextResponse.json(updated, { status: 200 })
	} catch (error) {
		console.error("Error updating project visibility:", error)
		return NextResponse.json(
			{ error: "Error updating project visibility" },
			{ status: 500 }
		)
	}
}
