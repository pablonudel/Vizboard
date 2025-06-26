"use client"

import React from "react"
import {
  ChevronRight,
  type LucideIcon,
} from "lucide-react"
import { useDraggable } from "@dnd-kit/core"
import { useLanguage } from "@/contexts/language-context"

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
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

interface Chart {
  name: string
  url: string
}

interface ChartType {
  name: string
  icon: LucideIcon
  charts: Chart[]
}

// Define props interface for NavChartTypes
interface NavChartTypesProps {
  chartTypes: ChartType[];
  onChartTypeClick?: (type: string, subtype?: string) => void;
}

function DraggableChartItem({ name, url, onClick }: { name: string; url: string; onClick?: () => void }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: name,
    data: {
      type: 'schema',
      name,
      url,
    },
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  return (
    <SidebarMenuSubItem
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="select-none"
      onClick={onClick}
    >
      <span className="text-sm text-muted-foreground hover:text-foreground transition-colors">
        {name}
      </span>
    </SidebarMenuSubItem>
  )
}

// Update function signature to accept chartTypes prop
export function NavChartTypes({
  chartTypes,
  onChartTypeClick
}: NavChartTypesProps) {
  const { t } = useLanguage()

  return (
    <SidebarGroup>
      <div className="flex items-center justify-between px-2">
        <SidebarGroupLabel>{t('chart_types')}</SidebarGroupLabel>
      </div>
      <SidebarMenu>
        {chartTypes.map((type) => (
          <Collapsible key={t(type.name)}>
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton className="group">
                  {React.createElement(type.icon, { className: "h-4 w-4" })}
                  <span>{t(type.name)}</span>
                  <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent>
              <SidebarMenuSub>
                {type.charts.map((chart) => (
                  <DraggableChartItem
                    key={t(chart.name)}
                    name={t(chart.name)}
                    url={chart.url}
                    onClick={onChartTypeClick ? () => onChartTypeClick(type.name, chart.name) : undefined}
                  />
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
} 