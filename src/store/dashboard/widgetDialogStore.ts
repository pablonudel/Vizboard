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
 * Optimized to prevent unnecessary re-renders by using direct selectors.
 */
export const useDialogState = () => {
	const isDialogOpen = useWidgetDialogStore((state) => state.isDialogOpen)
	const mode = useWidgetDialogStore((state) => state.mode)
	const selectedItem = useWidgetDialogStore((state) => state.selectedItem)
	return { isDialogOpen, mode, selectedItem }
}

/**
 * Hook to access the widget currently being edited in the dialog.
 * Returns editing widget, its id, fresh data, and the current widget (fresh or editing).
 * Optimized to prevent unnecessary re-renders by using direct selectors.
 */
export const useEditingWidget = () => {
	const editingWidget = useWidgetDialogStore((state) => state.editingWidget)
	const editingWidgetId = useWidgetDialogStore((state) => state.editingWidgetId)
	const freshWidgetData = useWidgetDialogStore((state) => state.freshWidgetData)
	const currentWidget = freshWidgetData || editingWidget
	return { editingWidget, editingWidgetId, freshWidgetData, currentWidget }
}

/**
 * Hook to access dialog actions for widgets.
 * Provides functions to open/close the dialog and set widget data.
 * Actions are stable and won't cause re-renders when used as dependencies.
 */
export const useDialogActions = () => {
	const openCreateDialog = useWidgetDialogStore(
		(state) => state.openCreateDialog
	)
	const openEditDialog = useWidgetDialogStore((state) => state.openEditDialog)
	const closeDialog = useWidgetDialogStore((state) => state.closeDialog)
	const setFreshWidgetData = useWidgetDialogStore(
		(state) => state.setFreshWidgetData
	)
	return { openCreateDialog, openEditDialog, closeDialog, setFreshWidgetData }
}
