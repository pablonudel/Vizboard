import { REVALIDATE_SECONDS } from "@/lib/revalidate"
import { TableDataResult, UseTableDataOptions } from "@/types/tables"
import { useCallback } from "react"
import useSWR from "swr"

const fetcher = async (
	key: [string, { projectId: string; tableName: string }, string?]
) => {
	const [url, params] = key
	const res = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(params),
	})

	if (!res.ok) {
		const err = await res.json().catch(() => ({}))
		throw new Error(err.error || "Failed to fetch table data")
	}

	const json = await res.json()
	const tableData = json.data?.data || json.data || []
	return Array.isArray(tableData) ? tableData : []
}

export function useTableData<T = unknown>({
	projectId,
	tableName,
	resetKey,
}: UseTableDataOptions): TableDataResult<T> {
	// Create a unique key that includes all parameters to force cache invalidation
	const swrKey =
		projectId && tableName
			? [`/api/tabledata`, { projectId, tableName }, resetKey]
			: null
	const { data, error, isLoading, mutate } = useSWR(
		swrKey as
			| [string, { projectId: string; tableName: string }, string?]
			| null,
		fetcher,
		{
			revalidateOnFocus: false,
			revalidateOnReconnect: true,
			dedupingInterval: 2000,
			errorRetryCount: 2,
			shouldRetryOnError: (error) => {
				return error.status >= 500
			},
			refreshInterval: REVALIDATE_SECONDS * 1000,
		}
	)

	const refetch = useCallback(() => {
		mutate()
	}, [mutate])

	return {
		data: data || null,
		loading: isLoading,
		error: error?.message || null,
		refetch,
	}
}
