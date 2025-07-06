"use client"

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import {
	useDialogActions,
	useDialogState,
	useEditingWidget,
} from "@/store/dashboard/widgetDialogStore"
import React from "react"
import { ConfigRenderer } from "./configRender"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CardContent } from "@/components/ui/card"
import { Settings, Plus, Edit } from "lucide-react"
import { widgets } from "@/lib/widget"
import { useLanguage } from "@/contexts/language-context"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ConfigDialogProps {
	projectId?: string
}

export const ConfigDialog: React.FC<ConfigDialogProps> = ({ projectId }) => {
	const { isDialogOpen, mode, selectedItem } = useDialogState()
	const { editingWidget } = useEditingWidget()
	const { closeDialog } = useDialogActions()
	const { t } = useLanguage()

	if (!selectedItem) return null

	// Get translated subtype or fallback to empty string if not found
	const getTranslatedSubtype = () => {
		if (selectedItem.subtype && typeof t === "function") {
			const translated = t(selectedItem.subtype)
			if (translated && translated !== selectedItem.subtype) return translated
		}
		if (selectedItem.subtype && t[selectedItem.subtype]) {
			return t[selectedItem.subtype]
		}
		// If subtype exists but no translation, fallback to empty string to avoid 'undefined'
		return selectedItem.subtype ? "" : selectedItem.type
	}

	const getDialogTitle = () => {
		const isEditing = mode === "edit"
		const action =
			typeof t === "function"
				? t(isEditing ? "edit" : "create")
				: isEditing
				? t.edit
				: t.create
		const subtype = getTranslatedSubtype()
		// Only show subtype if it is non-empty, otherwise just show the action
		return subtype ? `${action} ${subtype}` : action
	}

	// Render icon according to widget type config from widgets array
	const getWidgetIcon = () => {
		const widget = widgets.find((w) => w.type === selectedItem.type)
		if (widget && widget.icon) {
			const Icon = widget.icon
			return <Icon className='h-5 w-5' />
		}
		return <Settings className='h-5 w-5' />
	}

	return (
		<Dialog
			open={isDialogOpen}
			onOpenChange={(open) => {
				if (!open) closeDialog()
			}}>
			<DialogContent className='max-w-2xl max-h-[90vh] overflow-hidden'>
				<DialogHeader className='space-y-4'>
					<div className='flex items-center gap-3'>
						{getWidgetIcon()}
						<DialogTitle className='text-xl font-semibold'>
							{getDialogTitle()}
						</DialogTitle>
						<Badge
							variant={mode === "edit" ? "secondary" : "default"}
							className='text-xs'>
							{mode === "edit" ? (
								<Edit className='h-3 w-3 mr-1' />
							) : (
								<Plus className='h-3 w-3 mr-1' />
							)}
							{mode === "edit" ? "Editing" : "Creating"}
						</Badge>
					</div>
					<Separator />
				</DialogHeader>

				<ScrollArea className='max-h-[calc(90vh-200px)] pr-4'>
					<CardContent className='p-0'>
						<ConfigRenderer
							selectedItem={selectedItem}
							mode={mode}
							editingWidget={editingWidget}
							editingWidgetId={editingWidget?.id || null}
							onClose={closeDialog}
							isDialogOpen={isDialogOpen}
							projectId={projectId}
						/>
					</CardContent>
				</ScrollArea>
			</DialogContent>
		</Dialog>
	)
}
