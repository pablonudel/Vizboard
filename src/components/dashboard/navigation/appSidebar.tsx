"use client"

import * as React from "react"
import {
	DndContext,
	closestCenter,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core"
import {
	arrayMove,
	SortableContext,
	verticalListSortingStrategy,
	useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useWidgetsStore } from "@/store/dashboard/widgetsStore"
import {
	Sidebar,
	SidebarContent,
	SidebarHeader,
	SidebarRail,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuItem,
	SidebarMenuButton,
} from "@/components/ui/sidebar"
import { useDialogActions } from "@/store/dashboard"
import { project } from "@/types/project"
import { AddWidget } from "./addWidget"
import { ProjectSwitcher } from "../../projectSwitcher"
import { Separator } from "@/components/ui/separator"
import { ChevronsUpDown, AlertCircle } from "lucide-react"
import { widgets as widgetTypes } from "@/lib/widget"
import { useLanguage } from "@/contexts/language-context"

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
				title={`Unknown widget type: ${type}`}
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
		} = useSortable({ id: widget.id, transform: restrictToVerticalAxis })
		const style = {
			transform: CSS.Transform.toString(restrictToVerticalAxis(transform)),
			transition,
			opacity: isDragging ? 0.5 : 1,
			cursor: "grab",
		}
		return (
			<SidebarMenuItem
				ref={setNodeRef}
				style={style}
				{...attributes}
				{...listeners}>
				{children}
			</SidebarMenuItem>
		)
	}

	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<h1>Vizboard</h1>
				<ProjectSwitcher
					projectList={projectList}
					activeProjectId={activeProjectId}
				/>
			</SidebarHeader>
			<SidebarContent className='px-2'>
				<AddWidget onItemClick={openCreateDialog} />
				<Separator className='my-4' />
				<SidebarGroup>
					<SidebarGroupLabel>Dashboard Tree</SidebarGroupLabel>
					<SidebarGroupContent>
						<DndContext
							sensors={sensors}
							collisionDetection={closestCenter}
							onDragEnd={handleDragEnd}>
							<SortableContext
								items={orderedWidgets.map((w) => w.id)}
								strategy={verticalListSortingStrategy}>
								<SidebarMenu>
									{orderedWidgets.map((widget) => {
										const Icon = getWidgetIcon(widget.type)
										return (
											<SortableSidebarMenuItem key={widget.id} widget={widget}>
												<SidebarMenuButton className='flex items-center justify-between gap-3 hover:[&>svg:last-child]:opacity-100'>
													<div className='space-x-4 flex items-center'>
														<Icon className='w-4 h-4' />
														<span className='truncate text-ellipsis max-w-[150px]'>
															{widget.title || t(widget.subtype)}
														</span>
													</div>
													<ChevronsUpDown className='opacity-0 transition-opacity duration-150' />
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
