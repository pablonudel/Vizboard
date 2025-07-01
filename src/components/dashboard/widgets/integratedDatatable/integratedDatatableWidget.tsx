import React, { useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table2 } from "lucide-react";
import { WidgetSettingsMenu } from "../shared";
import { DataTable } from "@/components/dashboard/widgets/datatable/data-table";
import type { Widget as DashboardWidget } from '@/types/dashboard/shared';
import type { TableSchema } from '@/types/dashboard/shared';
import type { ColumnDef } from "@tanstack/react-table";
import type { ConfigData } from '@/types/widgets';
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { getTableColumnsFromSchema } from "@/components/dashboard/widgets/datatable/datatableColumns";
import { withSourceColumn } from "./integratedDatatableColumns";
import { Select, SelectTrigger, SelectContent, SelectItem } from "@/components/ui/select";
import { useLanguage } from "@/contexts/language-context";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

// Utilidad para limpiar headers
function cleanHeader(header: string) {
  return header.replace(/^_+/, "");
}

// Genera columnas con filtros y source primero
function getIntegratedColumns(columns: string[]): ColumnDef<Record<string, unknown>, unknown>[] {
  // dbsource primero
  const ordered = ["dbsource", ...columns.filter(c => c !== "dbsource")];
  return ordered.map(col => ({
    accessorKey: col,
    header: cleanHeader(col).toUpperCase(),
    enableColumnFilter: true,
  }));
}

// Este componente será el widget principal para la datatable integrada
// Recibirá props de configuración y renderizará el DataTable tradicional con los datos integrados

interface IntegratedDatatableWidgetProps {
  config: ConfigData & { connectionIds: string[]; table: string };
  widget?: DashboardWidget;
}

const IntegratedDatatableWidget = ({ config, widget }: IntegratedDatatableWidgetProps) => {
  const projectData = useProjectData();
  const { t } = useLanguage();
  // Tablas seleccionadas en la config (memoizado para dependencias estables)
  const tables = useMemo(
    () => Array.isArray(config?.tables) ? config.tables : (config?.table ? [config.table] : []),
    [config?.tables, config?.table]
  );
  // Key única para persistencia local
  const widgetKey = `integrateddatatable_selectedTable_${widget?.id || config?.table || ''}`;

  // Estado local para la tabla seleccionada, inicializado desde localStorage si existe y es válida
  const [selectedTable, setSelectedTableState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem(widgetKey);
      if (stored && tables.includes(stored)) return stored;
    }
    return tables[0] || "";
  });

  // Persistir selección en localStorage
  const setSelectedTable = useCallback((table: string) => {
    setSelectedTableState(table);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(widgetKey, table);
    }
  }, [widgetKey]);

  // Elimino el useEffect anterior que tenía dependencias incorrectas
  // Reset selectedTable solo si la tabla guardada ya no existe
  React.useEffect(() => {
    if (!tables.includes(selectedTable)) {
      setSelectedTable(tables[0] || "");
    }
  }, [tables, selectedTable, setSelectedTable]);

  // Usar estado local para los filtros de columna (como la tabla tradicional)
  const [columnFilters, setColumnFilters] = useState<{ id: string; value: unknown }[]>([]);

  const { data, error, isLoading, mutate } = useSWR(
    config && config.connectionIds && selectedTable
      ? ["/api/integrated-datatable", { ...config, table: selectedTable }]
      : null,
    ([url, body]) => fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(res => res.json())
  );

  // Get schema from the first connection as reference
  const schema: TableSchema | undefined = useMemo(() => {
    if (!projectData || !config?.connectionIds?.length || !selectedTable) return undefined;
    const firstConnId = config.connectionIds[0];
    return projectData.schemas?.[firstConnId]?.[selectedTable];
  }, [projectData, config, selectedTable]);

  // Get connection names for source column
  const sourceNames = useMemo(() => {
    if (!projectData || !config?.connectionIds) return [];
    return config.connectionIds
      .map((id: string) => projectData.connections.find((c) => c.id === id)?.title || projectData.connections.find((c) => c.id === id)?.name || id)
      .filter(Boolean);
  }, [projectData, config]);

  // Memoize columns for performance, prefer schema-based columns
  const columns: ColumnDef<Record<string, unknown>, unknown>[] = useMemo(() => {
    let baseCols: ColumnDef<Record<string, unknown>, unknown>[] = [];
    if (schema) {
      baseCols = getTableColumnsFromSchema(
        projectData.schemas?.[config.connectionIds[0]],
        selectedTable
      );
    } else if (data && data.columns) {
      baseCols = getIntegratedColumns(data.columns);
    }
    // Para forzar filtro tipo string en dbsource, lo haremos en el archivo de columnas
    const cols = withSourceColumn(baseCols, sourceNames);
    return cols;
  }, [schema, data, config, projectData, sourceNames, selectedTable]);

  return (
    <Card className="bg-muted/50 border-none rounded-md min-w-0 col-span-2">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <Table2 />
            <span className="font-semibold text-lg">{widget?.title || t('multi_db_widget_title')}</span>
            <Badge variant="secondary" className="ml-2">
              Multi-Database
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            {widget?.description && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" className="p-1 rounded-full hover:bg-muted transition-colors focus:outline-none">
                    <Info className="h-4 w-4 text-primary" />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={8} className="max-w-xs">
                  {widget.description}
                </TooltipContent>
              </Tooltip>
            )}
            <Select value={selectedTable} onValueChange={setSelectedTable}>
              <SelectTrigger className="w-[200px]">
                {selectedTable ? selectedTable.toUpperCase() : 'Sélectionnez une table'}
              </SelectTrigger>
              <SelectContent>
                {tables
                  .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                  .map((table: string, index: number) => (
                    <SelectItem key={index} value={table}>{table.toUpperCase()}</SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <WidgetSettingsMenu widget={widget} onRefresh={mutate} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!config || !config.connectionIds || tables.length === 0 ? (
          <div className="text-muted-foreground">{t('multi_db_widget_configure_help')}</div>
        ) : isLoading ? (
          <div className="text-muted-foreground">{t('multi_db_widget_loading')}</div>
        ) : error ? (
          <div className="text-destructive">{t('multi_db_widget_error')}</div>
        ) : !data || !data.rows || !data.columns ? (
          <div className="text-muted-foreground">{t('multi_db_widget_no_data')}</div>
        ) : (
          <DataTable
            columns={columns}
            data={data.rows}
            searchPlaceholder={t('multi_db_widget_search_placeholder', { table: selectedTable })}
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default IntegratedDatatableWidget;
