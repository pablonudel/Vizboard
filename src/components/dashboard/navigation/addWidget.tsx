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
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuItem,
  useSidebar
} from "@/components/ui/sidebar"
import { widgets } from "@/lib/widget"

interface WidgetDropdownProps {
  onItemClick: (type: string, subtype?: string) => void;
}

export function AddWidget({ onItemClick }: WidgetDropdownProps) {
  const { isMobile } = useSidebar()
  // const router = useRouter()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Add Widget</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            {widgets.map((widget, index) => (
              widget.subtypes
              ? 
              <DropdownMenuSub key={index}>
                <DropdownMenuSubTrigger>{widget.type}</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    {widget.subtypes.map((subtype, index) => (
                      <DropdownMenuItem key={index} onClick={() => onItemClick(widget.type, subtype)}>
                        {subtype}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              : 
              <DropdownMenuItem
                key={index}
                onClick={() => onItemClick(widget.type)}
                className="gap-2 p-2"
              >
                {widget.type}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}