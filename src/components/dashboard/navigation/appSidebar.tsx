"use client"

import * as React from "react"

import { useProjectData } from "@/components/providers/ProjectDataProvider"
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

interface AppSidebarProps {
	projectList: project[]
}

export function AppSidebar({
	projectList,
	...props
}: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
	const projectData = useProjectData() // Get active project from context
	const { openCreateDialog } = useDialogActions()

	const { t } = useLanguage()
	// Utilidad para obtener el icono según el type, con fallback robusto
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

	// Mapeo ordenado de widgets según orderedWidgetIds, igual que dashboardLayout
	const widgetMap = Object.fromEntries(
		projectData.widgets.map((w) => [w.id, w])
	)
	const orderedWidgets =
		projectData.orderedWidgetIds && projectData.orderedWidgetIds.length > 0
			? [...projectData.orderedWidgetIds]
					.map((id: string) => widgetMap[id])
					.filter(Boolean)
			: projectData.widgets

	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<h1>Vizboard</h1>
				<ProjectSwitcher
					projectList={projectList}
					activeProjectId={projectData?.id}
				/>
			</SidebarHeader>
			<SidebarContent className='px-2'>
				<AddWidget onItemClick={openCreateDialog} />
				<Separator className='my-4' />
				<SidebarGroup>
					<SidebarGroupLabel>Dashboard Tree</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{orderedWidgets.map((widget) => {
								const Icon = getWidgetIcon(widget.type)
								return (
									<SidebarMenuItem key={widget.id}>
										<SidebarMenuButton className='group flex items-center justify-between gap-3'>
											<div className='space-x-4 flex items-center'>
												<Icon className='w-4 h-4' />
												<span className='truncate text-ellipsis max-w-[150px]'>
													{widget.title || t(widget.subtype)}
												</span>
											</div>
											<ChevronsUpDown className='opacity-0 group-hover:opacity-100 transition-opacity duration-150' />
										</SidebarMenuButton>
									</SidebarMenuItem>
								)
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarRail />
		</Sidebar>
	)
}
