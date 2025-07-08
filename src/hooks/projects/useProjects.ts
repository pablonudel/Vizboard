import { ProjectListItem } from "@/lib/projects/types"
import useSWR from "swr"

interface ApiProjectsResponse {
	projects: ProjectListItem[]
	error?: string
}

/**
 * Fetches the list of projects for a given userId from the API.
 * Returns the parsed JSON response.
 */
const fetcher = (url: string): Promise<ApiProjectsResponse> =>
	fetch(url).then((res) => res.json())

/**
 * React hook to fetch and manage the list of projects for a user.
 * Uses SWR for caching and revalidation. Returns projects, loading, error, and mutate helpers.
 *
 * @deprecated Currently not being used in the codebase. All project fetching is handled
 * by useProjectsWithStore hook which integrates with Zustand store for state management.
 * This hook is kept for potential future use or backward compatibility.
 */
export function useProjects(userId: string) {
	const { data, error, mutate } = useSWR<ApiProjectsResponse>(
		userId ? `/api/userprojects?userId=${userId}` : null,
		fetcher,
		{
			revalidateOnFocus: true,
			revalidateOnReconnect: true,
			refreshInterval: 0,
		}
	)

	return {
		projects: data?.projects || [],
		isLoading: !error && !data,
		isError: error,
		mutate,
	}
}
