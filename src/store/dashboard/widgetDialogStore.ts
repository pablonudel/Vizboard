"use client"

import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"
import { SelectedItem } from "@/types/dashboard/shared"
import { Widget } from "@prisma/client"
import { create } from "zustand"
import { devtools } from "zustand/middleware"

export type DialogMode = "create" | "edit"

interface WidgetDialogState {
	isDialogOpen: boolean
	selectedItem: SelectedItem | null
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	freshWidgetData: Widget | null

	openCreateDialog: (type: string, subtype?: string) => void
	openEditDialog: (widget: Widget) => void
	closeDialog: () => void
	setFreshWidgetData: (widget: Widget | null) => void
}

export const useWidgetDialogStore = create<WidgetDialogState>()(
	devtools(
		(set) => ({
			isDialogOpen: false,
			selectedItem: null,
			mode: "create",
			editingWidget: null,
			editingWidgetId: null,
			freshWidgetData: null,

			openCreateDialog: (type: string, subtype?: string) => {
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
				const normalized = {
					type: widget.type,
					subtype: widget.subtype ?? undefined,
					configs: widget.configs,
				}
				const { type, subtype } = extractWidgetTypeInfo(normalized)

				set({
					isDialogOpen: true,
					mode: "edit",
					selectedItem: { type, subtype },
					editingWidget: widget,
					editingWidgetId: widget.id,
					freshWidgetData: null,
				})
			},

			closeDialog: () => {
				set({
					isDialogOpen: false,
				})
			},

			setFreshWidgetData: (widget: Widget | null) => {
				set({ freshWidgetData: widget })
			},
		}),
		{
			name: "widget-dialog-store",
		}
	)
)

/**
 * Hook to access the dialog state (open/close, mode, selected item).
 * Returns the current dialog state for widgets.
 */
export const useDialogState = () => {
	const store = useWidgetDialogStore()
	return {
		isDialogOpen: store.isDialogOpen,
		mode: store.mode,
		selectedItem: store.selectedItem,
	}
}

/**
 * Hook to access the widget currently being edited in the dialog.
 * Returns editing widget, its id, fresh data, and the current widget (fresh or editing).
 */
export const useEditingWidget = () => {
	const store = useWidgetDialogStore()
	return {
		editingWidget: store.editingWidget,
		editingWidgetId: store.editingWidgetId,
		freshWidgetData: store.freshWidgetData,
		currentWidget: store.freshWidgetData || store.editingWidget,
	}
}

/**
 * Hook to access dialog actions for widgets.
 * Provides functions to open/close the dialog and set widget data.
 */
export const useDialogActions = () => {
	const store = useWidgetDialogStore()
	return {
		openCreateDialog: store.openCreateDialog,
		openEditDialog: store.openEditDialog,
		closeDialog: store.closeDialog,
		setFreshWidgetData: store.setFreshWidgetData,
	}
}
