'use client';

import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from '@/components/ui/separator';
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useProjectConnections } from '@/hooks/projects/useProjectConnections';
import { revalidateProjectWidgets } from '@/hooks/useProjectWidgets';
import React, { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

interface DataTableConfigProps {
  widgetId?: string;
  onClose: () => void;
}

// Temporary widget type for handling both V1 and V2 formats
interface AnyWidget {
  id: string;
  configs?: unknown;
  description?: string;
  [key: string]: unknown;
}

interface AvailableConnection {
  id: string;
  name: string;
  type: string;
  status: string;
  hasSchema: boolean;
  tables: string[];
}

// Type for API connection response
interface ApiConnection {
  id: string;
  title: string;
  hasSchema: boolean;
}

export const DataTableConfig: React.FC<DataTableConfigProps> = ({ widgetId, onClose }) => {
  const projectData = useProjectData();
  const projectId = projectData?.id;
  
  // Fetch real connections for this project (always call hook)
  const { connections, isLoading: connectionsLoading, isError: connectionsError } = useProjectConnections(projectId || '');
  
  // Dashboard loading states
  const dashboardLoading = connectionsLoading;
  const dashboardError = connectionsError;

  // Component state
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  // Create connections from real database connections
  const availableConnections: AvailableConnection[] = useMemo(() => {
    // Use real connections from individual API
    if (connections && connections.length > 0) {
      return connections
        .filter((conn: ApiConnection) => conn.hasSchema) // Only show connections that have schema
        .map((conn: ApiConnection): AvailableConnection => ({
          id: conn.id,
          name: conn.title, // Use the real title from database
          type: 'postgresql',
          status: 'active',
          hasSchema: conn.hasSchema,
          tables: [] // Will be loaded when connection is selected
        }));
    }

    // Fallback to legacy projectData for projects without proper connections
    if (projectData?.dbSchema && typeof projectData.dbSchema === 'object') {
      const schemaObj = projectData.dbSchema as Record<string, unknown>;
      const tables = Object.keys(schemaObj).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
      
      return [{
        id: 'primary',
        name: 'Primary Database (Legacy)',
        type: 'postgresql',
        status: 'active',
        hasSchema: true,
        tables
      }];
    }

    // No data available
    return [];
  }, [projectData, connections]);

  // Get available tables from selected connection using schema API
  const { data: schemaData } = useSWR(
    selectedConnectionId && selectedConnectionId !== 'primary' && selectedConnectionId.trim() !== '' 
      ? `/api/getschema?connectionId=${selectedConnectionId}` 
      : null,
    async (url: string) => {
      console.log('Fetching schema from:', url);
      const response = await fetch(url);
      if (!response.ok) {
        console.error('Schema fetch failed:', response.status, response.statusText);
        throw new Error('Failed to fetch schema');
      }
      return response.json();
    }
  );

  const availableTables = useMemo(() => {
    if (!selectedConnectionId) return [];
    
    const connection = availableConnections.find((c: AvailableConnection) => c.id === selectedConnectionId);
    
    if (selectedConnectionId === 'primary') {
      // For legacy primary connection, use tables from schema
      return connection?.tables || [];
    } else {
      // For real connections, use schema from individual API
      if (schemaData?.schema && typeof schemaData.schema === 'object') {
        return Object.keys(schemaData.schema).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
      }
    }
    
    return [];
  }, [selectedConnectionId, availableConnections, schemaData]);

  // Get widgets 
  const widgets = useMemo(() => projectData?.widgets || [], [projectData?.widgets]);

  // Initialize widget data for editing
  useEffect(() => {
    if (widgetId && widgets) {
      const widgetsList = Array.isArray(widgets) ? widgets : Object.values(widgets);
      const widget = widgetsList.find((w: unknown) => {
        return w && typeof w === 'object' && (w as AnyWidget).id === widgetId;
      }) as AnyWidget | undefined;
      
      if (widget && widget.configs) {
        // V2 format: configs has connectionId and tables
        if (typeof widget.configs === 'object' && widget.configs && 'connectionId' in widget.configs) {
          const configs = widget.configs as { connectionId?: string; tables?: string[] };
          setSelectedConnectionId(configs.connectionId || '');
          setSelectedTables(configs.tables || []);
        } 
        // Legacy format: configs is a simple object with table names as keys
        else if (widget.configs && typeof widget.configs === 'object') {
          const configTables = Object.keys(widget.configs);
          setSelectedTables(configTables);
          // Auto-select primary connection for legacy widgets
          if (availableConnections.length > 0) {
            setSelectedConnectionId(availableConnections[0].id);
          }
        }
        setDescription(widget.description || '');
      }
    } else if (!widgetId && availableConnections.length > 0) {
      // For new widgets, auto-select the first available connection
      setSelectedConnectionId(availableConnections[0].id);
    }
  }, [widgetId, widgets, availableConnections]);

  // Clear selected tables when connection changes
  useEffect(() => {
    setSelectedTables([]);
  }, [selectedConnectionId]);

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
    
    // Build configs based on connection type
    let configs;
    if (selectedConnectionId === 'primary') {
      // Legacy format: just tables as keys (compatible with existing widgets)
      configs = { tables: selectedTables };
    } else {
      // V2 format: connection + tables for multi-connection support  
      configs = {
        connectionId: selectedConnectionId,
        tables: selectedTables,
      };
    }
    
    const widgetData = {
      projectId,
      type: "datatable",
      title: "Datatable",
      description,
      order: widgets.length,
      configs,
    };
    
    await upsertWidgetAction(widgetData, widgetId);
    await revalidateProjectWidgets(projectId);
    onClose();
  };

  // Show loading state
  if (!projectId) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">No project selected</p>
      </div>
    );
  }

  if (dashboardLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading dashboard data...</p>
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="flex flex-col items-center justify-center py-8 space-y-2">
        <p className="text-red-500">Error loading dashboard data</p>
        <p className="text-sm text-muted-foreground">{dashboardError}</p>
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
            {availableConnections.map((connection) => (
              <SelectItem key={connection.id} value={connection.id}>
                <div className="flex flex-col items-start">
                  <span>{connection.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {connection.type} • {connection.tables.length} tables
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {availableConnections.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No database connections available. Please configure a database connection first.
          </p>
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