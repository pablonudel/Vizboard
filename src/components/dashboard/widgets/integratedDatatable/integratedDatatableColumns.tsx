import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"

// Special column for dbsource, with select filter and friendly rendering

export function sourceColumnDef(
	sources: string[]
): ColumnDef<Record<string, unknown>, string> {
	return {
		accessorKey: "dbsource",
		header: "DBSOURCE",
		enableColumnFilter: true,
		filterFn: (row, columnId, filterValue) => {
			const rowValue = row.getValue(columnId)
			if (!filterValue) return true
			return String(rowValue)
				.toLowerCase()
				.includes(String(filterValue).toLowerCase())
		},
		cell: ({ getValue }) => {
			const value = getValue()
			return <Badge variant='outline'>{value}</Badge>
		},
		meta: {
			type: "string",
			filterType: "string",
		},
	}
}

// Helper to prepend the dbsource column to the schema columns

export function withSourceColumn(
	columns: ColumnDef<Record<string, unknown>, unknown>[],
	sources: string[]
): ColumnDef<Record<string, unknown>, unknown>[] {
	return [
		sourceColumnDef(sources),
		...columns.filter((c) => c.accessorKey !== "dbsource"),
	]
}
