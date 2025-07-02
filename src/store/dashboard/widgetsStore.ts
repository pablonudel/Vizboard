// ...existing code...
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import type { Widget } from "@/types/dashboard/shared"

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
// ...existing code...

export const useWidgetsStore = create<WidgetsState>()(
	devtools(
		(set, get) => ({
			resetWidgets: () => {
				set({ widgets: [], orderedWidgetIds: [] })
			},
			widgets: [],
			orderedWidgetIds: [],
			isLoading: false,
			hasLoadedOnce: false,
			error: null,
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
				} catch (e: any) {
					set({ isLoading: false, error: e.message || "Unknown error" })
				}
			},
			setWidgets(widgets, orderedIds) {
				set({ widgets, orderedWidgetIds: orderedIds })
			},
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
					// Opcional: puedes actualizar el store con la respuesta real del backend aquí
				} catch (e) {
					set({
						widgets: prevWidgets,
						orderedWidgetIds: prevOrder,
						error: e.message || "Error",
					})
				}
			},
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
				} catch (e) {
					set({ widgets: prevWidgets, error: e.message || "Error" })
				}
			},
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
				} catch (e) {
					set({
						widgets: prevWidgets,
						orderedWidgetIds: prevOrder,
						error: e.message || "Error",
					})
				}
			},
			async reorderWidgets(newOrder) {
				const prevOrder = get().orderedWidgetIds
				set({ orderedWidgetIds: newOrder })
				try {
					// Asume que el proyectoId está en el primer widget (ajusta si lo tienes en otro lado)
					const widgets = get().widgets
					const projectId = widgets[0]?.projectId || null
					if (projectId) {
						await fetch(`/api/projects/${projectId}/widgets/order`, {
							method: "PUT",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ orderedWidgetIds: newOrder }),
						})
					}
				} catch (e) {
					set({ orderedWidgetIds: prevOrder })
				}
			},
		}),
		{ name: "widgets-store" }
	)
)
