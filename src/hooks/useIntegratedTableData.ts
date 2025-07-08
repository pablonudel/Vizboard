import { useCallback } from "react"
import useSWR from "swr"
import { WIDGET_SWR_CONFIG, WIDGET_SWR_CONFIG_STRICT } from "@/lib/swrConfig"
import type { TableSchema } from "@/types/dashboard/shared"

interface UseIntegratedTableDataOptions {
	projectId?: string
	tableName?: string
	connectionIds?: string[]
	resetKey: string
	strict?: boolean // Use strict SWR config to prevent stale data
}

interface IntegratedTableDataResult<T = Record<string, unknown>> {
	data: T[] | null
	tableSchema: TableSchema | null // Mantener compatibilidad con useTableDataWithSchema
	fullSchema: Record<string, TableSchema> | null // Mantener compatibilidad con useTableDataWithSchema
	loading: boolean
	error: string | null
	refetch: () => void
	lastIntrospectionAt?: string // Mantener compatibilidad
	isStale?: boolean // Mantener compatibilidad
}

/**
 * Hook for fetching integrated table data from multiple connections.
 * Maintains the same interface as useTableDataWithSchema for consistency.
 */
export function useIntegratedTableData<T = Record<string, unknown>>({
	projectId,
	tableName,
	connectionIds,
	resetKey,
	strict = false,
}: UseIntegratedTableDataOptions): IntegratedTableDataResult<T> {
	const swrKey =
		projectId && tableName && connectionIds?.length
			? [
					"/api/integrated-datatable",
					{ projectId, table: tableName, connectionIds, resetKey },
			  ]
			: null

	const swrConfig = strict ? WIDGET_SWR_CONFIG_STRICT : WIDGET_SWR_CONFIG

	const { data, error, isLoading, mutate } = useSWR(
		swrKey,
		([url, body]) =>
			fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			}).then((res) => {
				if (!res.ok) {
					throw new Error(`HTTP ${res.status}: ${res.statusText}`)
				}
				return res.json()
			}),
		swrConfig
	)

	const refetch = useCallback(() => {
		mutate()
	}, [mutate])

	return {
		data: data?.rows || null,
		tableSchema: null, // Integrated data doesn't have a single schema
		fullSchema: null, // Could be enhanced to return merged schemas
		loading: isLoading,
		error: error?.message || null,
		refetch,
		lastIntrospectionAt: undefined,
		isStale: false,
	}
}
