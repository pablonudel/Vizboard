"use client"

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
} from "@/components/ui/sidebar"
import { useLanguage } from "@/contexts/language-context"
import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"
import type { WidgetSubtype, WidgetType } from "@/lib/widget"
import { widgets } from "@/lib/widget"
import { ChevronRight } from "lucide-react"
import React from "react"

interface WidgetDropdownProps {
	onItemClick: (type: WidgetType, subtype?: WidgetSubtype) => void
}

export function AddWidget({ onItemClick }: WidgetDropdownProps) {
	const { t } = useLanguage()
	const [openIndex, setOpenIndex] = React.useState<number | null>(null)

	return (
		<SidebarGroup>
			<div className='flex items-center justify-between'>
				<SidebarGroupLabel>{t("chart_types")}</SidebarGroupLabel>
			</div>
			<SidebarMenu>
				<ul>
					{widgets.map((widget, index) => {
						const Icon = widget.icon
						const isOpen = openIndex === index
						return (
							<Collapsible
								key={index}
								open={isOpen}
								onOpenChange={() => setOpenIndex(isOpen ? null : index)}>
								<SidebarMenuItem>
									<CollapsibleTrigger asChild>
										<SidebarMenuButton
											className='group'
											aria-expanded={isOpen}
											aria-haspopup='menu'
											aria-controls={`widget-submenu-${index}`}
											aria-labelledby={t("open_widget_menu", {
												type: t(widget.type),
											})}>
											<Icon className='mr-2 h-4 w-4' aria-hidden='true' />
											<span>{t(widget.type)}</span>
											<ChevronRight
												className={`h-4 w-4 transition-transform duration-200 ${
													isOpen ? "rotate-90" : ""
												}`}
												aria-hidden='true'
											/>
										</SidebarMenuButton>
									</CollapsibleTrigger>
								</SidebarMenuItem>
								<CollapsibleContent>
									<SidebarMenuSub
										id={`widget-submenu-${index}`}
										role='menu'
										aria-label={t("widget_subtypes_menu", {
											type: t(widget.type),
										})}>
										{widget.subtypes.map((subtype, idx) => (
											<SidebarMenuButton
												key={idx}
												name={subtype}
												role='menuitem'
												aria-label={t("select_widget_subtype", {
													subtype: t(subtype),
												})}
												onClick={() => {
													const normalized = extractWidgetTypeInfo({
														type: widget.type,
														subtype,
													})
													onItemClick(normalized.type, normalized.subtype)
												}}>
												{t(subtype)}
											</SidebarMenuButton>
										))}
									</SidebarMenuSub>
								</CollapsibleContent>
							</Collapsible>
						)
					})}
				</ul>
			</SidebarMenu>
		</SidebarGroup>
	)
}
