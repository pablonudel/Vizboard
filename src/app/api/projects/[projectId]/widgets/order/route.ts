import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function PUT(
	req: NextRequest,
	context: { params: Promise<{ projectId: string }> }
) {
	try {
		const session = await auth()
		if (!session?.user)
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

		const { projectId } = await context.params
		if (!projectId)
			return NextResponse.json({ error: "Missing projectId" }, { status: 400 })

		const { orderedWidgetIds } = await req.json()
		if (!orderedWidgetIds)
			return NextResponse.json(
				{ error: "Missing orderedWidgetIds" },
				{ status: 400 }
			)

		if (!Array.isArray(orderedWidgetIds))
			return NextResponse.json(
				{ error: "orderedWidgetIds must be an array" },
				{ status: 400 }
			)

		await prisma.project.update({
			where: { id: projectId, userId: session.user.id },
			data: { orderedWidgetIds },
		})
		return NextResponse.json({ success: true }, { status: 200 })
	} catch (error: unknown) {
		console.error("Failed to update widget order:", error)
		return NextResponse.json(
			{ error: "Failed to update widget order" },
			{ status: 500 }
		)
	}
}
