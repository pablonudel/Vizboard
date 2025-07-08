import { Widget } from "@prisma/client"
import useSWR from "swr"
import { WIDGET_SWR_CONFIG } from "@/lib/swrConfig"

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
			...WIDGET_SWR_CONFIG,
			// Override specific settings for widget fetching
			refreshInterval: 0, // No auto-refresh for widget metadata
			revalidateOnReconnect: false, // Widget metadata is less critical
			dedupingInterval: 100, // Faster deduping for widget operations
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
