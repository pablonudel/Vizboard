"use client"

import { Button } from "@/components/ui/button"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuPortal,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronRight, type LucideIcon } from "lucide-react"
import { widgets } from "@/lib/widget"
import { useLanguage } from "@/contexts/language-context"

interface WidgetDropdownProps {
	onItemClick: (type: WidgetType, subtype?: WidgetSubtype) => void
}

export function AddWidget({ onItemClick }: WidgetDropdownProps) {
	// const router = useRouter()
	const { t } = useLanguage()

	return (
		<SidebarGroup>
			<div className='flex items-center justify-between px-2'>
				<SidebarGroupLabel>{t("chart_types")}</SidebarGroupLabel>
			</div>
			<SidebarMenu>
				{widgets.map((widget, index) => {
					const Icon = widget.icon
					return (
						<Collapsible key={index}>
							<SidebarMenuItem>
								<CollapsibleTrigger asChild>
									<SidebarMenuButton className='group'>
										<Icon className='mr-2 h-4 w-4' />
										<span>{widget.type}</span>
										<ChevronRight className='h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-90' />
									</SidebarMenuButton>
								</CollapsibleTrigger>
							</SidebarMenuItem>
							<CollapsibleContent>
								<SidebarMenuSub>
									{widget.subtypes.map((subtype, index) => (
										<SidebarMenuButton
											key={index}
											name={subtype}
											onClick={() => onItemClick(widget.type, subtype)}>
											{subtype}
										</SidebarMenuButton>
									))}
								</SidebarMenuSub>
							</CollapsibleContent>
						</Collapsible>
					)
				})}
			</SidebarMenu>
		</SidebarGroup>
		// <SidebarMenu>
		//   <SidebarMenuItem>
		//     <DropdownMenu>
		//       <DropdownMenuTrigger asChild>
		//         <Button>Add Widget</Button>
		//       </DropdownMenuTrigger>
		//       <DropdownMenuContent
		//         className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
		//         align="start"
		//         side={isMobile ? "bottom" : "right"}
		//         sideOffset={4}
		//       >
		//         {widgets.map((widget, index) => (
		//           widget.subtypes
		//           ?
		//           <DropdownMenuSub key={index}>
		//             <DropdownMenuSubTrigger>{widget.type}</DropdownMenuSubTrigger>
		//             <DropdownMenuPortal>
		//               <DropdownMenuSubContent>
		//                 {widget.subtypes.map((subtype, index) => (
		//                   <DropdownMenuItem key={index} onClick={() => onItemClick(widget.type, subtype)}>
		//                     {subtype}
		//                   </DropdownMenuItem>
		//                 ))}
		//               </DropdownMenuSubContent>
		//             </DropdownMenuPortal>
		//           </DropdownMenuSub>
		//           :
		//           <DropdownMenuItem
		//             key={index}
		//             onClick={() => onItemClick(widget.type)}
		//             className="gap-2 p-2"
		//           >
		//             {widget.type}
		//           </DropdownMenuItem>
		//         ))}
		//       </DropdownMenuContent>
		//     </DropdownMenu>
		//   </SidebarMenuItem>
		// </SidebarMenu>
	)
}
