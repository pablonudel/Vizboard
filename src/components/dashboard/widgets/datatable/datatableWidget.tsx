"use client"

import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { useTableDataWithSchema } from '@/hooks/useTableDataWithSchema';
import type { Connection } from "@/types/dashboard/shared";
import { Widget } from "@prisma/client";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import WidgetSettingsMenu from "../widgetSettingsMenu";
import { DataTable } from "./data-table";
import { getTableColumnsFromSchema } from "./datatableColumns";

type DatatableConfigs = { tables: string[]; connectionId?: string };

export function DatatableWidget({ widget }: { widget: Widget }) {
  const projectData = useProjectData();
  const configs = widget.configs as DatatableConfigs | undefined;
  
  const tables = useMemo(
    () => Array.isArray(configs?.tables) ? configs.tables : [],
    [configs?.tables]
  );
  
  const connectionId = configs?.connectionId; // Extract connectionId from widget config
  
  const [selectedTable, setSelectedTable] = useState<string>(tables[0] || "");

  const projectId = projectData?.id;

  // Reset selectedTable when projectId or tables change
  useEffect(() => {
    setSelectedTable(tables[0] || "");
  }, [projectId, tables]);

  const shouldFetch = Boolean(projectId && selectedTable && tables.includes(selectedTable));
  
  // --- REMOVE DEBUG LOGS ---
  // console.log('DatatableWidget debug:', { 
  //   projectId, 
  //   selectedTable, 
  //   connectionId, 
  //   shouldFetch,
  //   hasConnectionId: !!connectionId,
  //   widgetId: widget.id
  // });
  
  // Usar el hook con esquema - solo pasar connectionId si existe
  const hookParams: {
    projectId?: string;
    tableName?: string;
    resetKey: string;
    connectionId?: string;
  } = {
    projectId: shouldFetch ? projectId : undefined,
    tableName: shouldFetch ? selectedTable : undefined,
    resetKey: `${projectId}-${selectedTable}-${connectionId || 'default'}`,
  };
  
  // Only pass connectionId if it exists, otherwise let the hook use projectId fallback
  if (shouldFetch && connectionId) {
    hookParams.connectionId = connectionId;
  }
  
  const { data, loading, error } = useTableDataWithSchema(hookParams);

  // Obtener el título de la conexión utilizada de forma segura y con fallback
  const connectionTitle = useMemo(() => {
    const connections = projectData.connections ?? [];
    if (!connectionId || !Array.isArray(connections)) {
      console.warn("[DatatableWidget] projectData.connections está vacío o no es un array", projectData);
      return undefined;
    }
    const connection = connections.find((conn: Connection) => conn.id === connectionId);
    return connection?.name;
  }, [connectionId, projectData]);

  // Usar schemas estrictamente tipado, con fallback
  const columns = useMemo(() => {
    const schemas = projectData.schemas ?? {};
    let schemaTables: Record<string, unknown> | undefined;
    if (connectionId && schemas[connectionId]) {
      schemaTables = schemas[connectionId] as Record<string, unknown>; // Forzar tipo
    } else {
      // fallback: use first available schema
      const firstSchema = Object.values(schemas)[0];
      schemaTables = firstSchema ? (firstSchema as Record<string, unknown>) : undefined;
    }
    if (!schemaTables || typeof schemaTables !== 'object') {
      console.warn("[DatatableWidget] No schema tables found for columns", { schemas, connectionId, selectedTable });
      return [];
    }
    return getTableColumnsFromSchema(schemaTables, selectedTable);
  }, [projectData.schemas, connectionId, selectedTable]);

  return (
    <Card className="bg-muted/50 border-none rounded-md">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <Table2 /> {widget.title} | {connectionTitle && connectionTitle}
          </div>
          <div className="flex items-center gap-3">
            {tables.length > 0 ? (
              <Select
                value={selectedTable}
                onValueChange={setSelectedTable}
              >
                <SelectTrigger className="w-[200px]">
                  {selectedTable ? selectedTable.toUpperCase() : 'Select Table'}
                </SelectTrigger>
                <SelectContent>
                  <ScrollArea>
                    <div className="max-h-48">
                      {tables.map((table: string, index: number) => (
                        <SelectItem key={index} value={table}>{table.toUpperCase()}</SelectItem>
                      ))}
                    </div>
                  </ScrollArea>
                </SelectContent>
              </Select>
            ) : (
              <span className="text-muted-foreground">No tables available</span>
            )}
            <WidgetSettingsMenu widget={widget} />
          </div>
        </CardTitle>
        {widget.description && (
          <CardDescription>
            {widget.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {tables.length === 0 && (
          <div className="text-muted-foreground">No tables configured for this widget.</div>
        )}
        {tables.length > 0 && shouldFetch && (
          <>
            {loading && <div className="text-muted-foreground">Loading table data...</div>}
            {error && <div className="text-destructive">{error}</div>}
            {!loading && !error && data && data.length > 0 && (
              <DataTable columns={columns} data={data} searchPlaceholder={`Search in ${selectedTable}`} />
            )}
            {!loading && !error && data && data.length === 0 && (
              <div className="text-muted-foreground">No data found for this table.</div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
