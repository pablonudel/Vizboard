import { ProjectWithConnections } from "@/lib/projects/types"
import { useProjectsStore } from "@/store/projects/projectsStore"
import { useEffect } from "react"
import useSWR from "swr"

// Specific type for API response that includes calculated fields
interface APIProjectResponse extends ProjectWithConnections {
	totalConnections?: number
	validConnections?: number
	hasValidatedConnections?: boolean
	totalSchemas?: number
	validSchemas?: number
	hasIntrospectedSchemas?: boolean
	lastSchemaIntrospectionAt?: Date
	widgetCount?: number
}

interface ApiProjectsResponse {
	projects: APIProjectResponse[]
	error?: string
}

/**
 * Fetches the list of projects for a given userId from the API.
 * Returns the parsed JSON response.
 */
const fetcher = (url: string): Promise<ApiProjectsResponse> =>
	fetch(url).then((res) => res.json())

/**
 * Hybrid React hook that combines SWR for remote fetching and Zustand for local state management of projects.
 * Keeps the local store in sync with the API and exposes store mutation functions for project management.
 */
export function useProjectsWithStore(userId: string) {
	const {
		projects,
		isLoading: storeLoading,
		error: storeError,
		lastFetchUserId,
		setProjects,
		setLoading,
		setError,
		setLastFetchUserId,
		clearProjects,
	} = useProjectsStore()

	const {
		data,
		error: swrError,
		mutate,
		isLoading: swrLoading,
	} = useSWR<ApiProjectsResponse>(
		userId ? `/api/userprojects?userId=${userId}` : null,
		fetcher,
		{
			revalidateOnFocus: false,
			revalidateOnReconnect: true,
			dedupingInterval: 5000,
		}
	)

	// Effect: Synchronize SWR-fetched projects with Zustand store when data changes
	useEffect(() => {
		if (data?.projects) {
			// Map ProjectWithConnections to StoreProjectItem
			const mappedProjects = data.projects.map(
				(project: APIProjectResponse) => {
					const dbconnections = project.dbconnections || []
					const totalConnections = dbconnections.length
					const validConnections = dbconnections.filter(
						(conn) => conn.isValid === true
					).length
					const hasValidatedConnections =
						dbconnections.length > 0 &&
						dbconnections.every(
							(conn) => conn.isValid !== null && conn.isValid !== undefined
						)
					return {
						...project,
						databases: dbconnections.map((conn) => conn.title) || [],
						totalConnections,
						validConnections,
						hasValidatedConnections,
						// Schema-related fields - now coming from API with real data
						totalSchemas: project.totalSchemas || 0,
						validSchemas: project.validSchemas || 0,
						hasIntrospectedSchemas: project.hasIntrospectedSchemas || false,
						lastSchemaIntrospectionAt:
							project.lastSchemaIntrospectionAt || undefined,
						widgetCount: project.widgetCount || 0,
					}
				}
			)
			setProjects(mappedProjects)
			setLastFetchUserId(userId)
			setError(null)
		}
	}, [data, setProjects, setLastFetchUserId, setError, userId])

	// Effect: Set error in store if SWR encounters an error
	useEffect(() => {
		if (swrError) {
			setError(swrError.message || "Error fetching projects")
		}
	}, [swrError, setError])

	// Effect: Set loading state in store based on SWR loading state
	useEffect(() => {
		setLoading(swrLoading)
	}, [swrLoading, setLoading])

	// Effect: Clear projects from store if the user changes
	useEffect(() => {
		if (userId && lastFetchUserId && userId !== lastFetchUserId) {
			clearProjects()
		}
	}, [userId, lastFetchUserId, clearProjects])

	// Function: Triggers SWR to re-fetch projects from the API
	const refreshProjects = () => mutate()

	// Return: Projects data, loading/error state, and store mutation functions
	return {
		projects,
		isLoading: swrLoading || storeLoading,
		error: swrError || storeError,
		mutate: refreshProjects,
		// Additional store functions for direct manipulation
		addProject: useProjectsStore((state) => state.addProject),
		updateProject: useProjectsStore((state) => state.updateProject),
		removeProject: useProjectsStore((state) => state.removeProject),
	}
}
