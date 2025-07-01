"use client"

import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { useTableDataWithSchema } from '@/hooks/useTableDataWithSchema';
import type { Connection } from "@/types/dashboard/shared";
import { Widget } from "@prisma/client";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { Table2 } from "lucide-react";
import { useEffect, useMemo, useState, useCallback } from "react";
import { WidgetSettingsMenu } from "../shared";
import { DataTable } from "./data-table";
import { getTableColumnsFromSchema } from "./datatableColumns";
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

type DatatableConfigs = { tables: string[]; connectionId?: string };

export function DatatableWidget({ widget }: { widget: Widget }) {
  const projectData = useProjectData();
  const configs = widget.configs as DatatableConfigs | undefined;
  
  const tables = useMemo(
    () => Array.isArray(configs?.tables) ? configs.tables : [],
    [configs?.tables]
  );
  
  const connectionId = configs?.connectionId; // Extract connectionId from widget config
  
  // Key única para persistencia local
  const widgetKey = `datatable_selectedTable_${widget.id}`;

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

  // Reset selectedTable solo si la tabla guardada ya no existe
  useEffect(() => {
    if (!tables.includes(selectedTable)) {
      setSelectedTable(tables[0] || "");
    }
  }, [tables, selectedTable, setSelectedTable]);

  const projectId = projectData?.id;

  const shouldFetch = Boolean(projectId && selectedTable && tables.includes(selectedTable));
  
  // Use the hook with schema - only pass connectionId if it exists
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
  
  const { data, loading, error, refetch } = useTableDataWithSchema(hookParams);

  // LOGS DE TESTEO
  console.log("DatatableWidget: schemas keys", Object.keys(projectData.schemas ?? {}));
  console.log("DatatableWidget: connectionId", connectionId);
  console.log("DatatableWidget: schema for connection", projectData.schemas?.[connectionId]);

  // Eliminar logs de depuración y mejorar tipados
  const connectionTitle = useMemo(() => {
    const connections = Array.isArray(projectData.connections) ? projectData.connections : [];
    if (!connectionId) {
      return undefined;
    }
    const connection = connections.find((conn: Connection) => conn.id === connectionId);
    return connection?.title;
  }, [connectionId, projectData]);

  // Use strictly typed schemas, with fallback
  const columns = useMemo(() => {
    const schemas = projectData.schemas ?? {};
    let schemaTables: Record<string, unknown> | undefined;
    if (connectionId && typeof schemas[connectionId] === 'object') {
      schemaTables = schemas[connectionId] as Record<string, unknown>;
    } else {
      // fallback: use first available schema
      const firstSchema = Object.values(schemas)[0];
      schemaTables = firstSchema && typeof firstSchema === 'object' ? (firstSchema as Record<string, unknown>) : undefined;
    }
    // Forzar tipo de columna dbaccess a 'json' para pruebas visuales
    if (schemaTables && typeof schemaTables === 'object' && schemaTables[selectedTable]) {
      const table = schemaTables[selectedTable] as { columns?: Record<string, unknown>[] };
      if (Array.isArray(table.columns)) {
        table.columns = table.columns.map(col =>
          col.name === 'dbaccess' ? { ...col, dataType: 'json' } : col
        );
      }
    }
    if (!schemaTables || typeof schemaTables !== 'object') {
      return [];
    }
    return getTableColumnsFromSchema(schemaTables, selectedTable, {});
  }, [projectData.schemas, connectionId, selectedTable]);

  return (
    <Card className="bg-muted/50 border-none rounded-md min-w-0 col-span-2">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <Table2 />
            <span className="font-semibold text-lg">{widget.title}</span>
            {connectionTitle && (
              <Badge variant="secondary" className="ml-2">
                {connectionTitle}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            {widget.description && (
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
                      {tables
                        .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                        .map((table: string, index: number) => (
                        <SelectItem key={index} value={table}>{table.toUpperCase()}</SelectItem>
                      ))}
                    </div>
                  </ScrollArea>
                </SelectContent>
              </Select>
            ) : (
              <span className="text-muted-foreground">No tables available</span>
            )}
            <WidgetSettingsMenu widget={widget} onRefresh={refetch} />
          </div>
        </CardTitle>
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
