"use client"

import * as React from "react"
import {
  Database,
  type LucideIcon,
} from "lucide-react"

import { NavVisualizations } from "@/components/nav-visualizations"
import { NavChartTypes } from "@/components/nav-chart-types"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { LanguageProvider } from "@/contexts/language-context"

// Define Visualization type here as it's used in NavVisualizations prop type
interface Visualization {
  name: string;
  url: string;
  icon: string;
  id: string;
  uid: string;
}

// Define Chart types here (moved from dashboard/page.tsx)
interface Chart {
  name: string;
  url: string;
}

interface ChartType {
  name: string;
  icon: LucideIcon;
  charts: Chart[];
}

// Define new props for AppSidebar
interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  visualizations: Visualization[];
  chartTypes: ChartType[];
  onAddVisualization: (name: string, icon: string) => void;
  onDeleteVisualization: (id: string) => void;
  onEditVisualization: (id: string, name: string, icon: string) => void;
  onChartTypeClick?: (type: string, subtype?: string) => void;
}

// This is sample data - Keeping teams and user here for now
const data = {
  teams: [
    {
      name: "Team 1",
      logo: Database,
      plan: "Active",
    },
    {
      name: "Team 2",
      logo: Database,
      plan: "Active",
    },
  ],
  user: {
    name: "John Doe",
    email: "john@example.com",
    avatar: "https://github.com/shadcn.png",
  },
}

// Update function signature to accept new props
export function AppSidebar({ 
  visualizations,
  chartTypes,
  onAddVisualization,
  onDeleteVisualization,
  onEditVisualization,
  onChartTypeClick,
  ...props 
}: AppSidebarProps) {
  return (
    <LanguageProvider>
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader>
          <div className="flex items-center justify-between">
            <TeamSwitcher teams={data.teams} />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <NavChartTypes chartTypes={chartTypes} onChartTypeClick={onChartTypeClick} />
          <Separator className="my-2" />
          {/* Pass visualizations and handlers down to NavVisualizations */}
          <NavVisualizations 
            visualizations={visualizations}
            onAddVisualization={onAddVisualization}
            onDeleteVisualization={onDeleteVisualization}
            onEditVisualization={onEditVisualization}
          />
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
    </LanguageProvider>
  )
}