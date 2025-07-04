import { REVALIDATE_SECONDS } from "@/lib/revalidate"
import {
	TableDataWithSchemaResult,
	UseTableDataWithSchemaOptions,
} from "@/types/tables"
import { useCallback } from "react"
import useSWR from "swr"

/**
 * Fetches table data and schema for a given project or connection.
 * Tries with connectionId first, then falls back to projectId if needed.
 * Returns data, table schema, full schema, last introspection date, and staleness flag.
 */
const fetcher = async ({
	projectId,
	tableName,
	connectionId,
}: {
	projectId: string
	tableName: string
	connectionId?: string
}) => {
	if (connectionId) {
		const dataRes = await fetch(
			`/api/tabledata?connectionId=${connectionId}&tableName=${encodeURIComponent(
				tableName
			)}`
		)
		const schemaRes = await fetch(`/api/getschema?connectionId=${connectionId}`)

		// If connectionId fails try with projectId
		if (!dataRes.ok || !schemaRes.ok) {
			if (projectId) {
				const dataResFallback = await fetch(
					`/api/tabledata?projectId=${projectId}&tableName=${encodeURIComponent(
						tableName
					)}`
				)
				const schemaResFallback = await fetch(
					`/api/getschema?projectId=${projectId}`
				)

				if (!dataResFallback.ok || !schemaResFallback.ok) {
					const dataErr = await dataResFallback.json().catch(() => ({}))
					const schemaErr = await schemaResFallback.json().catch(() => ({}))
					throw new Error(
						dataErr.error || schemaErr.error || "Failed to fetch data"
					)
				}

				const [dataJson, schemaJson] = await Promise.all([
					dataResFallback.json(),
					schemaResFallback.json(),
				])

				const tableData = dataJson.data || []
				const fullSchema = schemaJson.schema
				const tableSchema = fullSchema?.[tableName] || null

				return {
					data: Array.isArray(tableData) ? tableData : [],
					tableSchema,
					fullSchema,
					lastIntrospectionAt: schemaJson.lastIntrospectionAt,
					isStale: schemaJson.isStale || false,
				}
			} else {
				const dataErr = await dataRes.json().catch(() => ({}))
				const schemaErr = await schemaRes.json().catch(() => ({}))
				throw new Error(
					dataErr.error || schemaErr.error || "Failed to fetch data"
				)
			}
		}

		const [dataJson, schemaJson] = await Promise.all([
			dataRes.json(),
			schemaRes.json(),
		])

		const tableData = dataJson.data || []
		const fullSchema = schemaJson.schema
		const tableSchema = fullSchema?.[tableName] || null

		return {
			data: Array.isArray(tableData) ? tableData : [],
			tableSchema,
			fullSchema,
			lastIntrospectionAt: schemaJson.lastIntrospectionAt,
			isStale: schemaJson.isStale || false,
		}
	} else if (projectId) {
		const dataRes = await fetch(
			`/api/tabledata?projectId=${projectId}&tableName=${encodeURIComponent(
				tableName
			)}`
		)
		const schemaRes = await fetch(`/api/getschema?projectId=${projectId}`)

		if (!dataRes.ok || !schemaRes.ok) {
			const dataErr = await dataRes.json().catch(() => ({}))
			const schemaErr = await schemaRes.json().catch(() => ({}))
			throw new Error(
				dataErr.error || schemaErr.error || "Failed to fetch data"
			)
		}

		const [dataJson, schemaJson] = await Promise.all([
			dataRes.json(),
			schemaRes.json(),
		])

		const tableData = dataJson.data || []
		const fullSchema = schemaJson.schema
		const tableSchema = fullSchema?.[tableName] || null

		return {
			data: Array.isArray(tableData) ? tableData : [],
			tableSchema,
			fullSchema,
			lastIntrospectionAt: schemaJson.lastIntrospectionAt,
			isStale: schemaJson.isStale || false,
		}
	} else {
		throw new Error("Either connectionId or projectId is required")
	}
}

/**
 * React hook to fetch table data and schema for a given project or connection.
 * Uses SWR for caching and revalidation. Returns data, schema, loading, error, and refetch helpers.
 */
export function useTableDataWithSchema<T = unknown>({
	projectId,
	tableName,
	resetKey,
	connectionId,
}: UseTableDataWithSchemaOptions): TableDataWithSchemaResult<T> {
	const swrKey =
		projectId && tableName
			? [{ projectId, tableName, resetKey, connectionId }]
			: null

	const { data, error, isLoading, mutate } = useSWR(
		swrKey,
		(key) => fetcher(key[0]),
		{
			revalidateOnFocus: false,
			revalidateOnReconnect: true,
			dedupingInterval: 2000,
			errorRetryCount: 2,
			shouldRetryOnError: (error) => error.status >= 500,
			refreshInterval: REVALIDATE_SECONDS * 1000,
		}
	)

	const refetch = useCallback(() => {
		mutate()
	}, [mutate])

	return {
		data: data?.data || null,
		tableSchema: data?.tableSchema || null,
		fullSchema: data?.fullSchema || null,
		loading: isLoading,
		error: error?.message || null,
		refetch,
		lastIntrospectionAt: data?.lastIntrospectionAt,
		isStale: data?.isStale,
	}
}
