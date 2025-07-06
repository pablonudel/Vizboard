import React, { useEffect, useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CheckCircle, ChevronRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget"
import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"

interface TextBlockConfigProps {
	mode: DialogMode
	editingWidget: Widget | null
	editingWidgetId: string | null
	onClose: () => void
	isDialogOpen?: boolean
	projectId?: string // Fallback projectId prop
	type: string
	subtype: string
}

export const TextBlockConfig: React.FC<TextBlockConfigProps> = (props) => {
	const { t } = useLanguage()
	const {
		mode,
		editingWidget,
		onClose,
		isDialogOpen,
		projectId: projectIdProp,
		type,
		subtype,
	} = props
	const widget = editingWidget || props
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

	// widgetSubtype is now available for use in the component

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!projectId) return
		if (!title.trim()) return

		const widgetData = {
			projectId,
			type,
			subtype,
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
			{/* Title Section */}
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>{t("widget_title")}</h3>
					<Badge variant='destructive' className='text-xs'>
						{t("required")}
					</Badge>
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{t("enter_title_for_widget")}
				</p>
				<Input
					type='text'
					className='input input-bordered w-full min-h-[40px] rounded-md px-3 py-2 border'
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					required
					maxLength={100}
				/>
			</div>
			<div>
				<div className='flex items-center gap-2 mb-1'>
					<h3 className='text-lg font-medium'>{t("widget_description")}</h3>
					{widget.subtype === "text_block" && (
						<Badge variant='destructive' className='text-xs'>
							{t("required")}
						</Badge>
					)}
				</div>
				<p className='text-sm text-muted-foreground mb-2'>
					{widget.subtype === "section_title"
						? t("add_optional_description_to_help_identify_widget", {
								subtype: t(widget.subtype),
						  })
						: t("add_description_to_help_identify_widget", {
								subtype: t(widget.subtype),
						  })}
				</p>
				<Textarea
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					required={widget.subtype === "section_title" ? false : true}
					className='min-h-[80px]'
				/>
			</div>
			<div className='flex items-center justify-between pt-4'>
				<Button variant='outline' type='button' onClick={onClose}>
					{t("cancel_button") || t("cancel") || "Cancel"}
				</Button>
				<Button
					type='submit'
					className='min-w-[140px]'
					disabled={
						!title.trim() ||
						(widget.subtype === "text_block" && !description.trim())
					}>
					{mode === "edit" ? (
						<>
							<CheckCircle className='h-4 w-4 mr-2' />
							{t("save_button") || t("save") || "Update"}
						</>
					) : (
						<>
							<ChevronRight className='h-4 w-4 mr-2' />
							{t("create") || "Create"}
							{widget.subtype === "section_title" && ` ${t("section_title")}`}
							{widget.subtype === "text_block" && ` ${t("text_block")}`}
						</>
					)}
				</Button>
			</div>
		</form>
	)
}
