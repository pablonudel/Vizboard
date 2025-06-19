'use client';

import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from '@/components/ui/separator';
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDashboardData, useProjectWidgets } from '@/hooks/dashboard/useDashboardData';
import { getTableNamesForConnection, getValidConnections } from '@/types/dashboard/shared';
import { useParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

interface DataTableConfigProps {
  widgetId?: string;
  onClose: () => void;
}

export const DataTableConfig: React.FC<DataTableConfigProps> = ({ widgetId, onClose }) => {
  // Hooks siempre al tope
  const params = useParams();
  const projectId = (params?.projectId as string) ?? "";
  const { connections, schemas, project } = useDashboardData({ projectId });
  const { widgets, mutateWidgets } = useProjectWidgets(projectId);
  const validConnections = useMemo(() => {
    return getValidConnections(connections, schemas);
  }, [connections, schemas]);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | undefined>();
  const availableTables = useMemo(() => {
    if (!selectedConnectionId) return [];
    return getTableNamesForConnection(schemas, selectedConnectionId);
  }, [selectedConnectionId, schemas]);

  // Initialize widget data for editing
  useEffect(() => {
    if (widgetId && widgets.length > 0) {
      const widget = widgets.find((w) => w.id === widgetId);
      if (widget) {
        if (widget.configs?.connectionId) {
          setSelectedConnectionId(widget.configs.connectionId);
          setSelectedTables(widget.configs.tables || []);
        }
        setDescription(widget.description || "");
      }
    } else if (!widgetId && validConnections.length > 0) {
      setSelectedConnectionId(validConnections[0].id);
    }
  }, [widgetId, widgets, validConnections]);

  // Clear selected tables when connection changes
  useEffect(() => {
    if (selectedConnectionId && selectedTables.length > 0) {
      setSelectedTables([]);
    }
  }, [selectedConnectionId, selectedTables.length]);

  // Si no hay projectId, mostrar mensaje y no renderizar el resto
  if (!projectId) {
    return <div className="p-4 text-red-500">No project selected.</div>;
  }

  const handleAllTables = (checked: boolean) => {
    if (checked) {
      setSelectedTables(availableTables);
    } else {
      setSelectedTables([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!projectId) {
      throw new Error("No projectId found");
    }

    if (!selectedConnectionId) {
      throw new Error("No connection selected");
    }

    if (selectedTables.length === 0) {
      throw new Error("No tables selected");
    }
    
    const configs = {
      connectionId: selectedConnectionId,
      tables: selectedTables,
    };
    
    const widgetData = {
      projectId,
      type: "datatable",
      title: "Datatable",
      description,
      order: widgets.length,
      configs,
    };
    
    await upsertWidgetAction(widgetData, widgetId);
    await mutateWidgets();
    onClose();
  };

  if (!project) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading project data...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <div className="space-y-3">
        <Label>Description</Label>
        <Textarea
          placeholder="Optional description for this datatable widget"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
      </div>
      
      {/* Database Connection Selector */}
      <div className="space-y-3">
        <Label>Database Connection <span className="text-red-500">*</span></Label>
        <Select value={selectedConnectionId} onValueChange={setSelectedConnectionId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a database connection..." />
          </SelectTrigger>
          <SelectContent>
            {validConnections.map((connection) => {
              const tableCount = getTableNamesForConnection(schemas, connection.id).length;
              return (
                <SelectItem key={connection.id} value={connection.id}>
                  <div className="flex flex-col items-start">
                    <span>{connection.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {connection.type} • {tableCount} tables
                    </span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {validConnections.length === 0 && (
          <div className="text-center text-muted-foreground py-8 border-2 border-dashed border-muted rounded-lg">
            <p>No valid database connections available.</p>
            <p className="text-sm mt-1">Please ensure your project has active connections with schema data.</p>
          </div>
        )}
      </div>

      {/* Tables Selection */}
      {selectedConnectionId && availableTables.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Select Tables <span className="text-red-500">*</span></Label>
            {availableTables.length > 1 && (
              <div className='flex gap-3'>
                <Switch 
                  id="all" 
                  checked={selectedTables.length === availableTables.length}
                  onCheckedChange={handleAllTables}
                />
                <Label htmlFor="all">Select all tables</Label>
              </div>
            )}
          </div>
          <ScrollArea className={`w-full bg-sidebar rounded-md ${availableTables.length > 4 && 'pb-6'}`}>
            <div className='space-y-3 p-6 max-h-48'>
              {availableTables.map((table: string, index: number) => (
                <div key={table} className='space-y-3'>
                  {index !== 0 && <Separator/>}
                  <div className='flex gap-3'>
                    <Switch
                      id={table}
                      checked={selectedTables.includes(table)}
                      onCheckedChange={(checked) => {
                        setSelectedTables((prev) =>
                          checked
                            ? [...prev, table]
                            : prev.filter((t) => t !== table)
                        );
                      }}
                    />
                    <Label htmlFor={table}>{table.toUpperCase()}</Label>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Show message if connection selected but no tables */}
      {selectedConnectionId && availableTables.length === 0 && (
        <div className="text-center text-muted-foreground py-8 border-2 border-dashed border-muted rounded-lg">
          <p>No tables found in the selected database connection</p>
        </div>
      )}

      {/* Show message if no connection selected but valid connections exist */}
      {!selectedConnectionId && validConnections.length > 0 && (
        <div className="text-center text-muted-foreground py-8 border-2 border-dashed border-muted rounded-lg">
          <p>Please select a database connection to view available tables</p>
        </div>
      )}

      <div className="space-x-3">
        <Button variant="secondary" type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={!selectedConnectionId || selectedTables.length === 0}
        >
          {widgetId ? "Update Datatable" : "Add Datatable"}
        </Button>
      </div>
    </form>
  );
};
