import type { Widget } from "@/types/dashboard/shared"
import { mutate } from "swr"
import { create } from "zustand"
import { devtools } from "zustand/middleware"

interface WidgetsState {
	widgets: Widget[]
	orderedWidgetIds: string[]
	isLoading: boolean
	hasLoadedOnce: boolean
	error: string | null
	fetchWidgets: (projectId: string) => Promise<void>
	setWidgets: (widgets: Widget[], orderedIds: string[]) => void
	addWidget: (widget: Widget, projectId: string) => Promise<void>
	updateWidget: (widget: Widget, projectId: string) => Promise<void>
	deleteWidget: (widgetId: string, projectId: string) => Promise<void>
	reorderWidgets: (newOrder: string[]) => void
	resetWidgets: () => void
}

export const useWidgetsStore = create<WidgetsState>()(
	devtools(
		(set, get) => ({
			/**
			 * Reset the widgets and their order to empty arrays.
			 */
			resetWidgets: () => {
				set({ widgets: [], orderedWidgetIds: [] })
			},
			widgets: [],
			orderedWidgetIds: [],
			isLoading: false,
			hasLoadedOnce: false,
			error: null,
			/**
			 * Fetch widgets and their order for a given project from the API.
			 * Updates loading and error state accordingly.
			 */
			async fetchWidgets(projectId: string) {
				set({ isLoading: true, error: null })
				try {
					const res = await fetch(`/api/projects/${projectId}/dashboard`)
					if (!res.ok) throw new Error("Failed to fetch widgets")
					const json = await res.json()
					set({
						widgets: json.widgets || [],
						orderedWidgetIds:
							json.orderedWidgetIds || json.project?.orderedWidgetIds || [],
						isLoading: false,
						hasLoadedOnce: true,
						error: null,
					})
				} catch (e) {
					const errorMsg = e instanceof Error ? e.message : "Unknown error"
					set({ isLoading: false, error: errorMsg })
				}
			},
			/**
			 * Set the widgets and their order directly in the store.
			 */
			setWidgets(widgets, orderedIds) {
				set({ widgets, orderedWidgetIds: orderedIds })
			},
			/**
			 * Add a new widget to the store and persist it to the API.
			 * Rolls back on error.
			 */
			async addWidget(widget, projectId) {
				const prevWidgets = get().widgets
				const prevOrder = get().orderedWidgetIds
				set((state) => ({
					widgets: [...state.widgets, widget],
					orderedWidgetIds: [...state.orderedWidgetIds, widget.id],
				}))
				try {
					const res = await fetch(`/api/projects/${projectId}/widgets`, {
						method: "POST",
						body: JSON.stringify(widget),
						headers: { "Content-Type": "application/json" },
					})
					if (!res.ok) throw new Error("Error al crear widget")
					mutate(`/api/projects/${projectId}/dashboard`)
				} catch (e) {
					const errorMsg = e instanceof Error ? e.message : "Unknown error"
					set({
						widgets: prevWidgets,
						orderedWidgetIds: prevOrder,
						error: errorMsg,
					})
				}
			},
			/**
			 * Update an existing widget in the store and persist changes to the API.
			 * Rolls back on error.
			 */
			async updateWidget(widget, projectId) {
				const prevWidgets = get().widgets
				set((state) => ({
					widgets: state.widgets.map((w) => (w.id === widget.id ? widget : w)),
				}))
				try {
					const res = await fetch(
						`/api/projects/${projectId}/widgets/${widget.id}`,
						{
							method: "PUT",
							body: JSON.stringify(widget),
							headers: { "Content-Type": "application/json" },
						}
					)
					if (!res.ok) throw new Error("Error al actualizar widget")
					mutate(`/api/projects/${projectId}/dashboard`)
				} catch (e) {
					const errorMsg = e instanceof Error ? e.message : "Unknown error"
					set({ widgets: prevWidgets, error: errorMsg })
				}
			},
			/**
			 * Delete a widget from the store and the API by its ID.
			 * Rolls back on error.
			 */
			async deleteWidget(widgetId, projectId) {
				const prevWidgets = get().widgets
				const prevOrder = get().orderedWidgetIds
				set((state) => ({
					widgets: state.widgets.filter((w) => w.id !== widgetId),
					orderedWidgetIds: state.orderedWidgetIds.filter(
						(id) => id !== widgetId
					),
				}))
				try {
					const res = await fetch(
						`/api/projects/${projectId}/widgets/${widgetId}`,
						{
							method: "DELETE",
						}
					)
					if (!res.ok) throw new Error("Error al eliminar widget")
					mutate(`/api/projects/${projectId}/dashboard`)
				} catch (e) {
					const errorMsg = e instanceof Error ? e.message : "Unknown error"
					set({
						widgets: prevWidgets,
						orderedWidgetIds: prevOrder,
						error: errorMsg,
					})
				}
			},
			/**
			 * Reorder widgets in the store and persist the new order to the API.
			 * Rolls back on error.
			 */
			async reorderWidgets(newOrder) {
				const prevOrder = get().orderedWidgetIds
				set({ orderedWidgetIds: newOrder })
				try {
					const widgets = get().widgets
					const projectId = widgets[0]?.projectId || null
					if (projectId) {
						await fetch(`/api/projects/${projectId}/widgets/order`, {
							method: "PUT",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ orderedWidgetIds: newOrder }),
						})
					}
				} catch {
					set({ orderedWidgetIds: prevOrder })
				}
			},
		}),
		{ name: "widgets-store" }
	)
)
