import { WIDGET_SWR_CONFIG, WIDGET_SWR_CONFIG_STRICT } from "@/lib/swrConfig"
import type { TableSchema } from "@/types/dashboard/shared"
import { useCallback } from "react"
import useSWR from "swr"

interface UseIntegratedTableDataOptions {
	projectId?: string
	tableName?: string
	connectionIds?: string[]
	resetKey: string
	strict?: boolean
}

interface IntegratedTableDataResult<T = Record<string, unknown>> {
	data: T[] | null
	tableSchema: TableSchema | null
	fullSchema: Record<string, TableSchema> | null
	loading: boolean
	error: string | null
	refetch: () => void
	lastIntrospectionAt?: string
	isStale?: boolean
}

// Hook for fetching integrated table data from multiple connections.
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
		([url, body]: [
			string,
			{
				projectId: string
				table: string
				connectionIds: string[]
				resetKey: string
			}
		]) =>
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
		tableSchema: null,
		fullSchema: null,
		loading: isLoading,
		error: error?.message || null,
		refetch,
		lastIntrospectionAt: undefined,
		isStale: false,
	}
}
