import React, { useEffect, useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"

interface SectionTitleConfigProps {
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
	projectId?: string // Fallback projectId prop
}

export const SectionTitleConfig: React.FC<SectionTitleConfigProps> = ({
	mode,
	editingWidget,
	editingWidgetId,
	onClose,
	isDialogOpen,
	projectId: projectIdProp,
}) => {
	// Obtener widgets del store para fallback de projectId
	const widgets = useWidgetsStore((state) => state.widgets)
	const { fetchWidgets } = useWidgetsStore()
	// Fallback: prop > primer widget > null
	const projectId = projectIdProp || widgets[0]?.projectId || null

	const [title, setTitle] = useState("")
	const [description, setDescription] = useState("")

	// Preload values if editing
	useEffect(() => {
		if (isDialogOpen && mode === "edit" && editingWidget) {
			setTitle(editingWidget.title || "")
			setDescription(editingWidget.description || "")
		} else if (isDialogOpen && mode === "create") {
			setTitle("")
			setDescription("")
		}
	}, [isDialogOpen, mode, editingWidget])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!projectId) return
		if (!title.trim()) return

		const widgetData = {
			projectId,
			type: "text_titles",
			subtype: "section_title",
			title,
			description,
			configs: null,
		}
		const normalizedWidgetData = {
			...widgetData,
			...extractWidgetTypeInfo(widgetData),
		}
		await upsertWidgetAction(normalizedWidgetData, editingWidget?.id)
		await fetchWidgets(projectId)
		onClose()
	}

	return (
		<form className='space-y-6' onSubmit={handleSubmit}>
			<div>
				<Label htmlFor='title' className='mb-4'>
					Section Title
				</Label>
				<Input
					id='title'
					type='text'
					placeholder='Enter section title'
					className='w-full'
					value={title}
					onChange={(e) => setTitle(e.target.value)}
				/>
			</div>
			<div>
				<Label htmlFor='description' className='mb-4'>
					Section Description
				</Label>
				<Textarea
					id='description'
					placeholder='Enter section description'
					className='w-full mt-2'
					value={description}
					onChange={(e) => setDescription(e.target.value)}
				/>
			</div>
			<div className='flex justify-end gap-3'>
				<Button type='button' className='mt-4' onClick={onClose}>
					Cancel
				</Button>
				<Button type='submit' className='mt-4'>
					{mode === "edit" ? "Save" : "Create Section Title"}
				</Button>
			</div>
		</form>
	)
}
