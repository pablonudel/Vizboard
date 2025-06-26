"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { useDialogActions } from "@/store/dashboard/widgetDialogStore";
import {
  BarChart,
  LineChart,
  PieChart,
  Table,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

interface DashboardSidebarClientProps {
  visualizations: any[];
}

export default function DashboardSidebarClient({ visualizations }: DashboardSidebarClientProps) {
  const { openCreateDialog } = useDialogActions();
  const { t } = useLanguage();

  const chartTypes = [
    {
      name: t('bar_charts'),
      icon: BarChart as LucideIcon,
      charts: [
        { name: t('basic_bar'), url: "/bar-basic" },
        { name: t('stacked_bar'), url: "/bar-stacked" },
        { name: t('grouped_bar'), url: "/bar-grouped" },
        { name: t('horizontal_bar'), url: "/bar-horizontal" },
      ],
    },
    {
      name: t('line_charts'),
      icon: LineChart as LucideIcon,
      charts: [
        { name: t('basic_line'), url: "/line-basic" },
        { name: t('area_line'), url: "/area-line" },
        { name: t('stacked_area'), url: "/area-stacked" },
      ],
    },
    {
      name: t('pie_charts'),
      icon: PieChart as LucideIcon,
      charts: [
        { name: t('basic_pie'), url: "/pie-basic" },
        { name: t('donut'), url: "/donut" },
        { name: t('nested_pie'), url: "/pie-nested" },
      ],
    },
    {
      name: t('tables'),
      icon: Table as LucideIcon,
      charts: [
        { name: t('data_tables'), url: "/datatable" },
        { name: t('multiples_datatables'), url: "/integrated-datatable" },
      ],
    },
  ];

  const handleChartTypeClick = (type: string, subtype?: string) => {
    // Map sidebar label to widget type for tables
    if (type === t('tables')) {
      if (subtype === t('data_tables')) {
        openCreateDialog('DataTable');
        return;
      } else if (subtype === t('multiples_datatables')) {
        openCreateDialog('Integrated DataTable');
        return;
      }
    }
    // Map bar chart group to Charts type with Bar subtype
    if (type === t('bar_charts')) {
      openCreateDialog('Charts', 'Bar');
      return;
    }
    // Map line chart group to Charts type with Line subtype
    if (type === t('line_charts')) {
      openCreateDialog('Charts', 'Line');
      return;
    }
    // For all other chart types, pass through
    openCreateDialog(type, subtype);
  };
  const handleAddVisualization = (name: string, icon: string) => {};
  const handleDeleteVisualization = (id: string) => {};
  const handleEditVisualization = (id: string, name: string, icon: string) => {};

  return (
    <AppSidebar
      visualizations={visualizations}
      chartTypes={chartTypes}
      onAddVisualization={handleAddVisualization}
      onDeleteVisualization={handleDeleteVisualization}
      onEditVisualization={handleEditVisualization}
      onChartTypeClick={handleChartTypeClick}
    />
  );
} 