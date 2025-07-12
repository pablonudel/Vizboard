"use server"

import { withKnexConnection } from "@/lib/db/knexConnection"
export async function GetTableData(
	encryptedDbAccess: string,
	tableName: string
) {
	if (!encryptedDbAccess || !tableName) {
		return { error: "Missing database access or table name." }
	}

	// --- PATCH: Get table schema columns ---
	let tableColumns: string[] = []
	const { result, error } = await withKnexConnection(
		encryptedDbAccess,
		async (knex) => {
			try {
				// Get column names from schema
				const columnsInfo = await knex(tableName).columnInfo()
				tableColumns = Object.keys(columnsInfo)

				// Direct query, since tableName comes from introspected schema
				const data = await knex(tableName).select("*")

				// Get column types for robust normalization
				const columnTypes: Record<string, string> = {}
				for (const [col, info] of Object.entries(columnsInfo)) {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					columnTypes[col] = (info as any).type || ""
				}
				// Helper: sanitize value by type
				function sanitizeValue(
					value: unknown,
					type: string
				): string | number | null {
					if (value === undefined || value === null) return null
					if (type.match(/int|float|double|numeric|real|decimal/i)) {
						// Numeric type: coerce to number or null
						if (typeof value === "number") return isFinite(value) ? value : null
						if (typeof value === "string") {
							const num = Number(value)
							return isFinite(num) ? num : null
						}
						return null
					}
					// For all other types, coerce to string (never undefined/NaN)
					if (typeof value === "string") return value
					if (typeof value === "number")
						return isFinite(value) ? String(value) : null
					if (typeof value === "boolean") return value ? "true" : "false"
					if (value instanceof Date) return value.toISOString()
					return null
				}
				// Normalize all rows: ensure all schema columns are present in every row, and all values are valid
				const normalized = data.map((row: Record<string, unknown>) => {
					const norm: Record<string, unknown> = {}
					for (const col of tableColumns) {
						const type = columnTypes[col] || ""
						norm[col] = sanitizeValue(row[col], type)
					}
					return norm
				})
				// (Clean: remove debug log)
				return normalized
			} catch (err) {
				console.error("Error querying table:", tableName, err)
				throw new Error(`Table \"${tableName}\" could not be queried.`)
			}
		}
	)

	if (error) {
		console.error(`Error fetching data for table ${tableName}:`, error)
		const errorMessage = error instanceof Error ? error.message : String(error)
		return {
			error: `Failed to retrieve data for table ${tableName}: ${errorMessage}`,
		}
	}

	// (Clean: remove debug log)
	return { data: result }
}
