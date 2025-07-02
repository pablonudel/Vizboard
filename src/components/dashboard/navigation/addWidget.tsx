"use client"

import React from "react"
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
} from "@/components/ui/sidebar"
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronRight } from "lucide-react"
import { widgets } from "@/lib/widget"
import { useLanguage } from "@/contexts/language-context"
import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"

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
									<SidebarMenuButton className='group'>
										<Icon className='mr-2 h-4 w-4' />
										<span>{t(widget.type)}</span>
										<ChevronRight
											className={`h-4 w-4 transition-transform duration-200 ${
												isOpen ? "rotate-90" : ""
											}`}
										/>
									</SidebarMenuButton>
								</CollapsibleTrigger>
							</SidebarMenuItem>
							<CollapsibleContent>
								<SidebarMenuSub>
									{widget.subtypes.map((subtype, idx) => (
										<SidebarMenuButton
											key={idx}
											name={subtype}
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
			</SidebarMenu>
		</SidebarGroup>
	)
}
