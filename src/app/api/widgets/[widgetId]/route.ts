import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
	req: NextRequest,
	context: { params: Promise<{ widgetId: string }> }
) {
	try {
		const params = await context.params
		const { widgetId } = params

		const session = await auth()
		if (!session?.user?.id) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		if (!widgetId) {
			return NextResponse.json(
				{ error: "Widget ID is required" },
				{ status: 400 }
			)
		}

		const widget = await prisma.widget.findFirst({
			where: {
				id: widgetId,
				project: {
					userId: session.user.id,
				},
			},
		})

		if (!widget) {
			return NextResponse.json({ error: "Widget not found" }, { status: 404 })
		}

		return NextResponse.json(
			{
				success: true,
				widget,
			},
			{ status: 200 }
		)
	} catch (error) {
		console.error("Error fetching widget:", error)
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		)
	}
}
