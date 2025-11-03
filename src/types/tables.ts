// Table data hooks types

/** Options for useTableData hook */
export interface UseTableDataOptions {
	projectId?: string
	tableName?: string
	resetKey?: string
}

/** Result type for useTableData hook */
export interface TableDataResult<T = unknown> {
	data: T[] | null
	loading: boolean
	error: string | null
	refetch: () => void
}

/** Options for useTableDataWithSchema hook */
export interface UseTableDataWithSchemaOptions {
	projectId?: string
	tableName?: string
	resetKey?: string
	connectionId?: string
	strict?: boolean // Use strict SWR config to prevent stale data
}

/** Result type for useTableDataWithSchema hook */
export interface TableDataWithSchemaResult<T = unknown> {
	data: T[] | null
	tableSchema: unknown | null
	loading: boolean
	error: string | null
	refetch: () => void
	fullSchema?: { [tableName: string]: unknown } | null
	lastIntrospectionAt?: string
	isStale?: boolean
}
