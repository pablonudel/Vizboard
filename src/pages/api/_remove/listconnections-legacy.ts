import prisma from "@/lib/db/prisma"
import type { NextApiRequest, NextApiResponse } from "next"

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

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<ListConnectionsResponse>
) {
	if (req.method !== "GET") {
		return res
			.status(405)
			.json({ connections: [], error: "Method Not Allowed" })
	}

	const { projectId } = req.query

	if (!projectId || typeof projectId !== "string" || projectId.trim() === "") {
		return res.status(400).json({
			connections: [],
			error: "Falta o es inválido el projectId en la query.",
		})
	}

	try {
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

		res.status(200).json({ connections: result })
	} catch {
		res
			.status(500)
			.json({ connections: [], error: "Error al listar conexiones." })
	}
}
