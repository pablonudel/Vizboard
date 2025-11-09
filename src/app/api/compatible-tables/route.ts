import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema"
import { NextRequest, NextResponse } from "next/server"

interface CompatibleTablesRequest {
	connectionIds: string[]
}

interface TableColumn {
	name: string
	type: string
}

interface CompatibleTablesResponse {
	compatibleTables: string[]
	details: Record<string, { columns: TableColumn[] }>
}

export async function POST(req: NextRequest) {
	try {
		const { connectionIds } = (await req.json()) as CompatibleTablesRequest
		if (
			!connectionIds ||
			!Array.isArray(connectionIds) ||
			connectionIds.length < 2
		) {
			return NextResponse.json(
				{ error: "Two or more connection IDs are required." },
				{ status: 400 }
			)
		}
		// Get schemas for all connections
		const schemas = await Promise.all(
			connectionIds.map(async (id) => ({
				id,
				schema: await getOrCreateDbSchema(id),
			}))
		)
		// Map tables by connection
		const tablesByConn: Record<string, Record<string, TableColumn[]>> = {}
		for (const { id, schema } of schemas) {
			tablesByConn[id] = {}
			for (const tableName in schema) {
				tablesByConn[id][tableName] = (schema[tableName]?.columns || []).map(
					(col: TableColumn & { dataType?: string }) => ({
						name: col.name,
						type: col.type || col.dataType,
					})
				)
			}
		}
		// Find tables present in all connections
		const allTableNames = Object.values(tablesByConn).map((conn) =>
			Object.keys(conn)
		)
		const candidateTables = allTableNames.reduce((a, b) =>
			a.filter((t) => b.includes(t))
		)

		// Filter only tables that have the same columns and types in all connections
		const compatibleTables: string[] = []
		const details: CompatibleTablesResponse["details"] = {}
		function normalizeColumns(cols: TableColumn[]): string {
			return JSON.stringify(
				[...cols]
					.sort((a, b) => a.name.localeCompare(b.name))
					.map((col) => ({ name: col.name, type: col.type }))
			)
		}
		for (const table of candidateTables) {
			const refColumnsNorm = normalizeColumns(
				tablesByConn[connectionIds[0]][table]
			)
			let allMatch = true
			for (const connId of connectionIds) {
				const colsNorm = normalizeColumns(tablesByConn[connId][table])
				if (colsNorm !== refColumnsNorm) {
					allMatch = false
					break
				}
			}
			if (allMatch) {
				compatibleTables.push(table)
				details[table] = { columns: tablesByConn[connectionIds[0]][table] }
			}
		}
		return NextResponse.json({ compatibleTables, details }, { status: 200 })
	} catch (error) {
		console.error(error)
		return NextResponse.json(
			{ error: "Error fetching compatible tables" },
			{ status: 500 }
		)
	}
}
