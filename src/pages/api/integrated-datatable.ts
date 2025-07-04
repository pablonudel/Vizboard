import prisma from "@/lib/db/prisma"
import { GetTableData } from "@/app/actions/dashboard/getTableData"
import type { NextApiRequest, NextApiResponse } from "next"

interface IntegratedDatatableRequest {
	connectionIds: string[]
	table: string
	filters?: Record<string, unknown>
	limit?: number
	offset?: number
}

interface IntegratedDatatableRow {
	[key: string]: unknown
	dbsource: string
}

interface IntegratedDatatableResponse {
	columns: string[]
	rows: IntegratedDatatableRow[]
	total: number
}

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse
) {
	if (req.method !== "POST") {
		return res.status(405).json({ error: "Method not allowed" })
	}
	try {
		const body = req.body as IntegratedDatatableRequest
		const { connectionIds, table } = body
		if (
			!connectionIds ||
			!Array.isArray(connectionIds) ||
			connectionIds.length < 2
		) {
			return res
				.status(400)
				.json({ error: "Se requieren al menos dos conexiones." })
		}
		if (!table) {
			return res.status(400).json({ error: "Falta el nombre de la tabla." })
		}

		const connections = await prisma.dbConnection.findMany({
			where: { id: { in: connectionIds } },
			select: { id: true, title: true, dbAccess: true },
		})

		let allRows: IntegratedDatatableRow[] = []
		const allColumnsSet = new Set<string>()
		for (const conn of connections) {
			try {
				const result = await GetTableData(conn.dbAccess, table)
				if (result && Array.isArray(result.data)) {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					const rowsWithSource = result.data.map((row: any) => {
						Object.keys(row).forEach((col) => allColumnsSet.add(col))
						return { ...row, dbsource: conn.title || conn.id }
					})
					allRows = allRows.concat(rowsWithSource)
				}
			} catch {
				// Silenciar errores individuales de conexiones
			}
		}
		// Unify columns
		let allColumns = Array.from(allColumnsSet)
		allColumns = allColumns.filter((col) => col !== "dbsource")
		allColumns.push("dbsource")
		const response: IntegratedDatatableResponse = {
			columns: allColumns,
			rows: allRows,
			total: allRows.length,
		}
		return res.status(200).json(response)
	} catch {
		return res.status(400).json({ error: "Error procesando la solicitud" })
	}
}
