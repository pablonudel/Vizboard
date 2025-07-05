import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/db/prisma"

export async function PUT(
	req: NextRequest,
	context: { params: { projectId: string } }
) {
	const { projectId } = await context.params
	const { orderedWidgetIds } = await req.json()

	if (!Array.isArray(orderedWidgetIds)) {
		return NextResponse.json(
			{ error: "orderedWidgetIds must be an array" },
			{ status: 400 }
		)
	}

	try {
		await prisma.project.update({
			where: { id: projectId },
			data: { orderedWidgetIds },
		})
		return NextResponse.json({ success: true })
	} catch {
		return NextResponse.json(
			{ error: "Failed to update widget order" },
			{ status: 500 }
		)
	}
}
