"use client"

import { SelectedItem } from "@/types/widgets"
import { Widget } from "@prisma/client"
import { create } from "zustand"
import { devtools } from "zustand/middleware"

export type DialogMode = "create" | "edit"

interface WidgetDialogState {
	// Dialog state
	isDialogOpen: boolean
	selectedItem: SelectedItem | null
	mode: DialogMode

	// Widget being edited
	editingWidget: Widget | null
	editingWidgetId: string | null

	// Fresh widget data from API
	freshWidgetData: Widget | null

	// Actions
	openCreateDialog: (type: string, subtype?: string) => void
	openEditDialog: (widget: Widget) => void
	closeDialog: () => void
	setFreshWidgetData: (widget: Widget | null) => void
}

// Helper function to extract widget type information
function extractWidgetTypeInfo(widget: Widget): {
	type: string
	subtype?: string
} {
	// Normaliza cualquier variante de "datatables"
	const dtType = String(widget.type || "").toLowerCase()
	if (
		["datatable", "datatables", "data tables", "data table"].includes(dtType)
	) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "simple_dataTable"
		}
		return { type: "datatables", subtype }
	}

	// Normaliza cualquier variante de "area_charts"
	if (["area_charts", "area charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "basic_area"
		}
		return { type: "area_charts", subtype }
	}

	// Normaliza cualquier variante de "bar_charts"
	if (["bar_charts", "bar charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "basic_bar"
		}
		return { type: "bar_charts", subtype }
	}

	// Normaliza cualquier variante de "line_charts"
	if (["line_charts", "line charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "basic_line"
		}
		return { type: "line_charts", subtype }
	}

	// Normaliza cualquier variante de "pie_charts"
	if (["pie_charts", "pie charts"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "basic_pie"
		}
		return { type: "pie_charts", subtype }
	}

	// Normaliza cualquier variante de "text_titles"
	if (["text_titles", "text titles"].includes(dtType)) {
		let subtype: string | undefined = undefined
		if (
			"subtype" in widget &&
			typeof (widget as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget as Record<string, unknown>).subtype as string
		} else if (
			widget.configs &&
			typeof widget.configs === "object" &&
			"subtype" in (widget.configs as Record<string, unknown>) &&
			typeof (widget.configs as Record<string, unknown>).subtype === "string"
		) {
			subtype = (widget.configs as Record<string, unknown>).subtype as string
		} else {
			subtype = "section_title"
		}
		return { type: "text_titles", subtype }
	}

	// Fallback genérico
	return { type: widget.type, subtype: (widget as any).subtype }
}

export const useWidgetDialogStore = create<WidgetDialogState>()(
	devtools(
		(set) => ({
			// Initial state
			isDialogOpen: false,
			selectedItem: null,
			mode: "create",
			editingWidget: null,
			editingWidgetId: null,
			freshWidgetData: null,

			// Actions
			openCreateDialog: (type: string, subtype?: string) => {
				console.log("🟢 Zustand: Opening create dialog for", { type, subtype })
				set({
					isDialogOpen: true,
					mode: "create",
					selectedItem: { type, subtype },
					editingWidget: null,
					editingWidgetId: null,
					freshWidgetData: null,
				})
			},

			openEditDialog: (widget: Widget) => {
				console.log("🟡 Zustand: Opening edit dialog for widget", widget.id)
				const { type, subtype } = extractWidgetTypeInfo(widget)

				set({
					isDialogOpen: true,
					mode: "edit",
					selectedItem: { type, subtype },
					editingWidget: widget,
					editingWidgetId: widget.id,
					freshWidgetData: null, // Will be set when fresh data is fetched
				})
			},

			closeDialog: () => {
				console.log("🔴 Zustand: Closing dialog")
				set({
					isDialogOpen: false,
					// Keep other data intact for potential immediate reopening
				})
			},

			setFreshWidgetData: (widget: Widget | null) => {
				console.log("Zustand: Setting fresh widget data", widget?.id)
				set({ freshWidgetData: widget })
			},
		}),
		{
			name: "widget-dialog-store",
		}
	)
)

// Selectors for common use cases
export const useDialogState = () => {
	const store = useWidgetDialogStore()
	return {
		isDialogOpen: store.isDialogOpen,
		mode: store.mode,
		selectedItem: store.selectedItem,
	}
}

export const useEditingWidget = () => {
	const store = useWidgetDialogStore()
	return {
		editingWidget: store.editingWidget,
		editingWidgetId: store.editingWidgetId,
		freshWidgetData: store.freshWidgetData,
		// Use fresh data if available, otherwise fall back to editing widget
		currentWidget: store.freshWidgetData || store.editingWidget,
	}
}

export const useDialogActions = () => {
	const store = useWidgetDialogStore()
	return {
		openCreateDialog: store.openCreateDialog,
		openEditDialog: store.openEditDialog,
		closeDialog: store.closeDialog,
		setFreshWidgetData: store.setFreshWidgetData,
	}
}
