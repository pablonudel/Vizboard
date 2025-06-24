import React, { useMemo, useState } from "react";
import useSWR from "swr";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  // Usar estado local para los filtros de columna (como la tabla tradicional)
  const [columnFilters, setColumnFilters] = useState<{ id: string; value: unknown }[]>([]);

  const { data, error, isLoading, mutate } = useSWR(
    config && config.connectionIds && config.table
      ? ["/api/integrated-datatable", config]
      : null,
    ([url, body]) => fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(res => res.json())
  );

  // Get schema from the first connection as reference
  const schema: TableSchema | undefined = useMemo(() => {
    if (!projectData || !config?.connectionIds?.length || !config?.table) return undefined;
    const firstConnId = config.connectionIds[0];
    return projectData.schemas?.[firstConnId]?.[config.table];
  }, [projectData, config]);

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
        config.table
      );
    } else if (data && data.columns) {
      baseCols = getIntegratedColumns(data.columns);
    }
    // Para forzar filtro tipo string en dbsource, lo haremos en el archivo de columnas
    const cols = withSourceColumn(baseCols, sourceNames);
    return cols;
  }, [schema, data, config, projectData, sourceNames]);

  return (
    <Card className="bg-muted/50 border-none rounded-md">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <Table2 />
            {widget?.title || "Datatable Integrada"}
            <Badge variant="secondary">
              {config?.table ? config.table.toUpperCase() : "Sin tabla"}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <WidgetSettingsMenu widget={widget} onRefresh={mutate} />
          </div>
        </CardTitle>
        {widget?.description && (
          <CardDescription>
            {widget.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {!config || !config.connectionIds || !config.table ? (
          <div className="text-muted-foreground">Configura las conexiones y tabla desde el menú de settings.</div>
        ) : isLoading ? (
          <div className="text-muted-foreground">Cargando datos integrados...</div>
        ) : error ? (
          <div className="text-destructive">Error al cargar datos integrados</div>
        ) : !data || !data.rows || !data.columns ? (
          <div className="text-muted-foreground">No hay datos para mostrar.</div>
        ) : (
          <DataTable
            columns={columns}
            data={data.rows}
            searchPlaceholder="Buscar en todas las conexiones..."
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default IntegratedDatatableWidget;
