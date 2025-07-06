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
import { Card, CardContent } from "@/components/ui/card"
import { BarChart3, Table, Settings, Plus, Edit } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ConfigDialogProps {
	projectId?: string
}

export const ConfigDialog: React.FC<ConfigDialogProps> = ({ projectId }) => {
	const { isDialogOpen, mode, selectedItem } = useDialogState()
	const { editingWidget } = useEditingWidget()
	const { closeDialog } = useDialogActions()

	if (!selectedItem) return null

	const getDialogTitle = () => {
		const isEditing = mode === "edit"
		const baseTitle = selectedItem.subtype
			? `${selectedItem.type} - ${selectedItem.subtype}`
			: selectedItem.type

		return `${isEditing ? "Edit" : "Create"} ${baseTitle} Widget`
	}

	const getWidgetIcon = () => {
		switch (selectedItem.type) {
			case "datatables":
				switch (selectedItem.subtype) {
					case "simple_dataTable":
					case "integrated_dataTable":
						return <Table className='h-5 w-5' />
					default:
						return <Table className='h-5 w-5' />
				}
			case "bar_charts":
			case "line_charts":
			case "area_charts":
			case "pie_charts":
				return <BarChart3 className='h-5 w-5' />
			default:
				return <Settings className='h-5 w-5' />
		}
	}

	const getWidgetColor = () => {
		switch (selectedItem.type) {
			case "datatables":
				switch (selectedItem.subtype) {
					case "simple_dataTable":
					case "integrated_dataTable":
						return "bg-blue-500/10 text-blue-600 border-blue-200"
					default:
						return "bg-blue-500/10 text-blue-600 border-blue-200"
				}
			case "bar_charts":
			case "line_charts":
			case "area_charts":
			case "pie_charts":
				return "bg-green-500/10 text-green-600 border-green-200"
			default:
				return "bg-gray-500/10 text-gray-600 border-gray-200"
		}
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
						<div className={`p-2 rounded-lg border ${getWidgetColor()}`}>
							{getWidgetIcon()}
						</div>
						<div className='flex-1'>
							<DialogTitle className='text-xl font-semibold'>
								{getDialogTitle()}
							</DialogTitle>
							<div className='flex items-center gap-2 mt-1'>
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
								{selectedItem.subtype && (
									<Badge variant='outline' className='text-xs'>
										{selectedItem.subtype}
									</Badge>
								)}
							</div>
						</div>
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
