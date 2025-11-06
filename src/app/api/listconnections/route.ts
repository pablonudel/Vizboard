import { isProjectOwner } from "@/app/actions/project/crud"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { NextResponse } from "next/server"

type ConnectionSummary = {
	id: string
	title: string
	lastIntrospectionAt: Date | null
	hasSchema: boolean
	isValid?: boolean
}

type ListConnectionsResponse = {
	connections: ConnectionSummary[]
	error?: string
}

export async function GET(req: Request) {
	try {
		const session = await auth()
		if (!session?.user) {
			return NextResponse.json(
				{
					error: "Unauthenticated",
					code: "unauthorized",
					message: "Access not authorized",
				},
				{ status: 401 }
			)
		}
		const url = new URL(req.url)
		const projectId = url.searchParams.get("projectId")

		if (!projectId || projectId.trim() === "") {
			return NextResponse.json(
				{
					connections: [],
					error: "Falta o es inválido el projectId en la query.",
				} as ListConnectionsResponse,
				{ status: 400 }
			)
		}
		const { isOwner } = await isProjectOwner(session.user.id, projectId)
		if (!isOwner) {
			return NextResponse.json(
				{
					error: "Unauthenticated",
					code: "unauthorized",
					message: "Access not authorized",
				},
				{ status: 401 }
			)
		}

		const connections = await prisma.dbConnection.findMany({
			where: { projectId },
			select: {
				id: true,
				title: true,
				lastIntrospectionAt: true,
				dbSchema: true,
				isValid: true,
			},
		})

		const result: ConnectionSummary[] = connections.map((conn) => ({
			id: conn.id,
			title: conn.title,
			lastIntrospectionAt: conn.lastIntrospectionAt,
			hasSchema: !!conn.dbSchema,
			isValid: conn.isValid ?? undefined,
		}))

		return NextResponse.json({ connections: result } as ListConnectionsResponse)
	} catch (err) {
		console.error("Error listing connections:", err)
		return NextResponse.json(
			{
				connections: [],
				error: "Error al listar conexiones.",
			} as ListConnectionsResponse,
			{ status: 500 }
		)
	}
}

export const runtime = "nodejs"
