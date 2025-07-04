import useSWR from "swr"

/**
 * Fetches the list of database connections for a given projectId from the API.
 * Returns the parsed JSON response.
 */
const fetcher = (url: string) => fetch(url).then((res) => res.json())

/**
 * React hook to fetch and manage the list of database connections for a project.
 * Uses SWR for caching and revalidation. Returns connections, loading, error, and mutate helpers.
 */
export function useProjectConnections(projectId: string) {
	const { data, error, mutate } = useSWR(
		projectId && projectId.trim() !== ""
			? `/api/listconnections?projectId=${projectId}`
			: null,
		fetcher
	)
	return {
		connections: data?.connections || [],
		isLoading: !error && !data && projectId && projectId.trim() !== "",
		isError: error,
		mutate,
	}
}
