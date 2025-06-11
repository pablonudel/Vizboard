"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useTableDataWithSchema } from '@/hooks/useTableDataWithSchema'
import { useProjectStore } from '@/lib/store/projectStore'
import { Widget } from "@prisma/client"
import { ScrollArea } from "@radix-ui/react-scroll-area"
import { Settings, Table2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

type DatatableConfigs = { tables: string[] };

export function DatatableWidget({ widget }: { widget: Widget }) {
  const tables = useMemo(
    () => Array.isArray((widget.configs as DatatableConfigs | undefined)?.tables)
      ? (widget.configs as DatatableConfigs).tables
      : [],
    [widget.configs]
  );
  
  const [selectedTable, setSelectedTable] = useState<string>(tables[0] || "");

  const { projectData } = useProjectStore();
  const projectId = projectData?.id;

  // Reset selectedTable when projectId or tables change
  useEffect(() => {
    console.log('Project or tables changed, resetting selectedTable from', selectedTable, 'to', tables[0] || "");
    setSelectedTable(tables[0] || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, tables]);

  const shouldFetch = Boolean(projectId && selectedTable && tables.includes(selectedTable));
  
  // Usar el hook con esquema y forzar reset con projectId
  const { data, tableSchema, loading, error } = useTableDataWithSchema({
    projectId: shouldFetch ? projectId : undefined,
    tableName: shouldFetch ? selectedTable : undefined,
    resetKey: `${projectId}-${selectedTable}`, // Clave única que cambia con proyecto y tabla
  });

  console.log('DatatableWidget render:', { 
    projectId, 
    selectedTable, 
    shouldFetch, 
    loading, 
    hasData: !!data,
    dataLength: data?.length,
    hasSchema: !!tableSchema
  });

  

  return (
    <Card className="col-span-3 bg-muted/50 border-none rounded-md">
      <CardHeader>
        <CardTitle className="flex gap-3 items-center justify-between">
          <div className="flex gap-3 items-center">
            <Table2 /> {widget.title}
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
            <Settings />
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
              <ScrollArea className="max-h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {Object.keys(data[0] as object).map((col) => (
                        <TableHead key={col}>{col}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((row, i) => (
                      <TableRow key={i}>
                        {Object.values(row as Record<string, unknown>).map((val, j) => (
                          <TableCell key={j}>{String(val)}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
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