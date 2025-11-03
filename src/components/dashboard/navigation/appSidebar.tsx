"use client"

import { VizboardLogo } from "@/../public/vizboard-logo"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
} from "@/components/ui/sidebar"
import { Switch } from "@/components/ui/switch"
import { useLanguage } from "@/contexts/language-context"
import { widgets as widgetTypes } from "@/lib/widget"
import { useDialogActions } from "@/store/dashboard"
import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import { project } from "@/types/project"
import {
	closestCenter,
	DndContext,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core"
import {
	arrayMove,
	SortableContext,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { AlertCircle, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { useState } from "react"
import { ProjectSwitcher } from "../../projectSwitcher"
import { AddWidget } from "./addWidget"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
	projectList: project[]
	activeProjectId?: string
}

export function AppSidebar({
	projectList,
	activeProjectId,
	...props
}: AppSidebarProps) {
	const { widgets, orderedWidgetIds, reorderWidgets } = useWidgetsStore()
	const { openCreateDialog } = useDialogActions()
	const { t } = useLanguage()

	// Utility function to get the icon for a widget type
	function getWidgetIcon(type: string) {
		const found = widgetTypes.find((w) => w.type === type)
		if (found && found.icon) return found.icon
		// Fallback: AlertCircle in amber, with proper typing and display name
		const FallbackIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
			<AlertCircle
				className='text-amber-500'
				{...props}
				aria-label={`Unknown widget type: ${type}`}
			/>
		)
		FallbackIcon.displayName = "FallbackWidgetIcon"
		return FallbackIcon
	}

	// Ordered widgets based on the orderedWidgetIds
	const widgetMap = Object.fromEntries(widgets.map((w) => [w.id, w]))

	const orderedWidgets =
		orderedWidgetIds && orderedWidgetIds.length > 0
			? [...orderedWidgetIds].map((id: string) => widgetMap[id]).filter(Boolean)
			: widgets

	// Edit mode state
	const [editMode, setEditMode] = useState(false)

	// DND-kit setup
	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 5 },
		})
	)
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	function handleDragEnd(event: any) {
		const { active, over } = event
		if (active && over && active.id !== over.id) {
			const oldIndex = orderedWidgets.findIndex((w) => w.id === active.id)
			const newIndex = orderedWidgets.findIndex((w) => w.id === over.id)
			if (oldIndex !== -1 && newIndex !== -1) {
				const newOrder = arrayMove(
					orderedWidgets.map((w) => w.id),
					oldIndex,
					newIndex
				)
				reorderWidgets(newOrder)
			}
		}
	}
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	function restrictToVerticalAxis(transform: any) {
		return {
			...transform,
			x: 0,
		}
	}

	function SortableSidebarMenuItem({
		widget,
		children,
	}: {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		widget: any
		children: React.ReactNode
	}) {
		const {
			attributes,
			listeners,
			setNodeRef,
			transform,
			transition,
			isDragging,
		} = useSortable({ id: widget.id })
		const style = {
			transform: CSS.Transform.toString(restrictToVerticalAxis(transform)),
			transition,
			opacity: !editMode ? 0.5 : isDragging ? 0.5 : 1,
			cursor: editMode ? "grab" : "default",
		}
		return (
			<SidebarMenuItem
				ref={setNodeRef}
				style={style}
				{...attributes}
				{...(editMode ? listeners : {})}
				tabIndex={editMode ? 0 : -1}
				aria-disabled={!editMode}>
				{children}
			</SidebarMenuItem>
		)
	}

	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<div className='mx-3 h-16 flex items-center'>
					<Link href='/' aria-label='Go to Main Page'>
						<span style={{ display: "block", height: "auto", width: 170 }}>
							<VizboardLogo />
						</span>
					</Link>
				</div>
				<ProjectSwitcher
					projectList={projectList}
					activeProjectId={activeProjectId}
				/>
			</SidebarHeader>
			<SidebarContent className='px-2'>
				<AddWidget onItemClick={openCreateDialog} />
				<Separator className='my-1' />
				<SidebarGroup>
					{widgets.length > 0 && (
						<div>
							<SidebarGroupLabel className='w-full flex items-center justify-between'>
								{t("layout")}
								<div className='flex items-center gap-2'>
									<Label htmlFor='toggle-order-edit' className='text-xs'>
										{t("edit_mode")}
									</Label>
									<Switch
										id='toggle-order-edit'
										checked={editMode}
										onCheckedChange={setEditMode}
									/>
								</div>
							</SidebarGroupLabel>
						</div>
					)}
					<SidebarGroupContent>
						<DndContext
							sensors={sensors}
							collisionDetection={closestCenter}
							onDragEnd={editMode ? handleDragEnd : undefined}>
							<SortableContext
								items={orderedWidgets.map((w) => w.id)}
								strategy={verticalListSortingStrategy}>
								<SidebarMenu>
									{orderedWidgets.map((widget) => {
										const Icon = getWidgetIcon(widget.type)
										return (
											<SortableSidebarMenuItem key={widget.id} widget={widget}>
												<SidebarMenuButton
													className='flex items-center justify-between gap-3 hover:[&>svg:last-child]:opacity-100'
													disabled={!editMode}
													tabIndex={editMode ? 0 : -1}
													aria-disabled={!editMode}
													aria-label={
														editMode
															? t("reorder_widget", {
																	name:
																		widget.title || t(String(widget.subtype)),
															  })
															: t("widget_disabled", {
																	name:
																		widget.title || t(String(widget.subtype)),
															  })
													}
													title={widget.title || t(String(widget.subtype))}>
													<div className='space-x-4 flex items-center'>
														<Icon className='w-4 h-4' aria-hidden='true' />
														<span className='truncate text-ellipsis max-w-[150px]'>
															{widget.title || t(String(widget.subtype))}
														</span>
													</div>
													<ChevronsUpDown
														className='opacity-0 transition-opacity duration-150'
														aria-hidden='true'
													/>
												</SidebarMenuButton>
											</SortableSidebarMenuItem>
										)
									})}
								</SidebarMenu>
							</SortableContext>
						</DndContext>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarRail />
		</Sidebar>
	)
}
