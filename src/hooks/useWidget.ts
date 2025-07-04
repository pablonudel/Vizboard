import { Widget } from "@prisma/client"
import useSWR from "swr"

/**
 * Fetches a widget by its ID from the API.
 * Returns the widget object if successful, otherwise throws an error.
 */
const fetchWidget = async (widgetId: string): Promise<Widget> => {
	const res = await fetch(`/api/widgets/${widgetId}`, {
		method: "GET",
		headers: { "Content-Type": "application/json" },
	})
	if (!res.ok) throw new Error("Failed to fetch widget")
	const data = await res.json()
	return data.widget
}

/**
 * React hook to fetch and manage a single widget by its ID.
 * Uses SWR for caching and revalidation. Returns widget data, loading, error, mutate, and refresh helpers.
 */
export function useWidget(widgetId: string | null) {
	const {
		data,
		error,
		isLoading,
		mutate: mutateWidget,
	} = useSWR(
		widgetId ? [`/api/widgets/${widgetId}`, widgetId] : null,
		() => fetchWidget(widgetId!),
		{
			refreshInterval: 0,
			revalidateOnFocus: false,
			revalidateOnReconnect: false,
			dedupingInterval: 100,
		}
	)

	/**
	 * Forces a refresh of the widget data from the API.
	 */
	const refreshWidget = async () => {
		if (widgetId) {
			console.log("useWidget: Forcing refresh for widget", widgetId)
			await mutateWidget()
		}
	}

	return {
		widget: data || null,
		isLoading,
		error,
		mutateWidget,
		refreshWidget,
	}
}
