import { Badge } from "@/components/ui/badge"
import type { ColumnDef } from "@tanstack/react-table"

// Local type for column meta that may include 'sources' (Option A)
type SourceDescriptor = string
type ColumnMetaWithSources = {
	type?: "string" | "number" | "boolean" | "date"
	sources?: SourceDescriptor[]
}

export function sourceColumnDef(
	sources?: SourceDescriptor[]
): ColumnDef<Record<string, unknown>, unknown> {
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
			const value = String(getValue())
			return <Badge variant='outline'>{value}</Badge>
		},
		// Put sources inside meta to keep compatibility with ColumnDef
		// cast to any/unknown to satisfy varying ColumnMeta shapes across tanstack versions
		meta: {
			type: "string",
			sources,
			// filterType: "string",
		} as unknown as ColumnMetaWithSources,
	}
}

// Helper to prepend the dbsource column to the schema columns

export function withSourceColumn(
	columns: ColumnDef<Record<string, unknown>, unknown>[],
	sources: string[]
): ColumnDef<Record<string, unknown>, unknown>[] {
	type ColumnWithKey = ColumnDef<Record<string, unknown>, unknown> & {
		accessorKey?: string
	}

	return [
		sourceColumnDef(sources),
		...columns.filter((c) => (c as ColumnWithKey).accessorKey !== "dbsource"),
	]
}
