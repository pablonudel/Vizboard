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
import { useWidget } from '@/hooks/useWidget';
import { DialogMode, useDialogActions, useEditingWidget } from '@/store/dashboard/widgetDialogStore';
import { Widget } from '@prisma/client';
import React, { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

interface DataTableConfigProps {
  mode: DialogMode;
  editingWidget: Widget | null;
  editingWidgetId: string | null;
  onClose: () => void;
  isDialogOpen?: boolean;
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

export const DataTableConfig: React.FC<DataTableConfigProps> = ({ 
  mode, 
  editingWidget, 
  editingWidgetId, 
  onClose, 
  isDialogOpen 
}) => {
  const projectData = useProjectData();
  const projectId = projectData?.id;
  
  // Get fresh widget data and actions from Zustand store
  const { setFreshWidgetData } = useDialogActions();
  const { currentWidget } = useEditingWidget();
  
  // Get fresh widget data from database when editing
  const { widget: freshWidget, isLoading: widgetLoading, refreshWidget } = useWidget(editingWidgetId);
  
  // Update store with fresh widget data when it's loaded
  useEffect(() => {
    if (freshWidget) {
      setFreshWidgetData(freshWidget);
    }
  }, [freshWidget, setFreshWidgetData]);
  
  console.log('🔧 DataTableConfig RENDER:', {
    mode,
    editingWidgetId,
    freshWidgetAvailable: !!freshWidget,
    currentWidget: currentWidget ? { id: currentWidget.id, configs: currentWidget.configs } : null,
    isDialogOpen,
    widgetLoading
  });
  
  // Fetch real connections for this project (always call hook)
  const { connections, isLoading: connectionsLoading, isError: connectionsError } = useProjectConnections(projectId || '');
  
  // Dashboard loading states
  const dashboardLoading = connectionsLoading;
  const dashboardError = connectionsError;

  // Component state
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  console.log('🔧 DataTableConfig STATE:', {
    selectedConnectionId,
    selectedTablesLength: selectedTables.length,
    selectedTables,
    description
  });

  // Create connections from real database connections
  const availableConnections: AvailableConnection[] = useMemo(() => {
    if (connections && connections.length > 0) {
      return connections
        .filter((conn: ApiConnection) => conn.hasSchema)
        .map((conn: ApiConnection): AvailableConnection => ({
          id: conn.id,
          name: conn.title,
          type: 'postgresql',
          status: 'active',
          hasSchema: conn.hasSchema,
          tables: []
        }));
    }
    // No data available
    return [];
  }, [connections]);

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
    if (schemaData?.schema && typeof schemaData.schema === 'object') {
      return Object.keys(schemaData.schema).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    }
    return [];
  }, [selectedConnectionId, schemaData]);

  // Initialize widget data for editing - simplified with Zustand
  useEffect(() => {
    console.log('🔧 DataTableConfig: Initializing with currentWidget:', {
      currentWidget: currentWidget ? { id: currentWidget.id, configs: currentWidget.configs } : null,
      mode,
      isDialogOpen,
      availableConnectionsLength: availableConnections.length
    });
    
    if (isDialogOpen && mode === 'edit' && currentWidget && currentWidget.configs) {
      const configs = currentWidget.configs as { connectionId?: string; tables?: string[] };
      
      console.log('🔧 DataTableConfig: Widget configs:', configs);
      
      if (configs.connectionId) {
        setSelectedConnectionId(configs.connectionId);
      }
      
      if (configs.tables && Array.isArray(configs.tables)) {
        setSelectedTables(configs.tables);
      }
      
      setDescription(currentWidget.description || '');
    } else if (isDialogOpen && mode === 'create' && availableConnections.length > 0) {
      // For new widgets, auto-select the first available connection
      console.log('🔧 DataTableConfig: New widget, setting default connection');
      setSelectedConnectionId(availableConnections[0].id);
      setSelectedTables([]);
      setDescription('');
    }
  }, [currentWidget, mode, isDialogOpen, availableConnections]);

  // Force refresh widget data when dialog opens for editing
  useEffect(() => {
    if (isDialogOpen && mode === 'edit' && editingWidgetId && refreshWidget) {
      console.log('🔧 DataTableConfig: Dialog opened for editing, refreshing widget data');
      refreshWidget().catch((error) => {
        console.error('🔧 DataTableConfig: Widget refresh failed:', error);
      });
    }
  }, [isDialogOpen, mode, editingWidgetId, refreshWidget]);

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
      configs,
      // Only include order if we're editing an existing widget
      ...(currentWidget && { order: currentWidget.order })
    };
    
    await upsertWidgetAction(widgetData, currentWidget?.id);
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

  if (dashboardLoading || (editingWidgetId && widgetLoading)) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading...</p>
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
          {editingWidget ? "Update Datatable" : "Add Datatable"}
        </Button>
      </div>
    </form>
  );
};