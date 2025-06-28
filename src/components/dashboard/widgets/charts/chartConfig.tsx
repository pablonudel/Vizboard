'use client';

import { upsertWidgetAction } from "@/app/actions/dashboard/upsertWidget";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { revalidateProjectWidgets } from '@/hooks/dashboard';
import { useProjectConnections } from '@/hooks/projects/useProjectConnections';
import { useWidget } from '@/hooks/useWidget';
import { DialogMode, useDialogActions, useEditingWidget } from '@/store/dashboard/widgetDialogStore';
import { ChartConfig } from "@/types/dashboard/charts";
import { Widget } from '@prisma/client';
import React, { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

interface ChartConfigProps {
  mode: DialogMode;
  editingWidget: Widget | null;
  editingWidgetId: string | null;
  onClose: () => void;
  isDialogOpen?: boolean;
  chartType: 'Bar' | 'Line' | 'Area' | 'Pie';
}

interface AvailableConnection {
  id: string;
  name: string;
  type: string;
  status: string;
  hasSchema: boolean;
  tables: string[];
}

interface ApiConnection {
  id: string;
  title: string;
  hasSchema: boolean;
}

export const ChartConfigComponent: React.FC<ChartConfigProps> = ({ 
  mode, 
  editingWidget, 
  editingWidgetId, 
  onClose, 
  isDialogOpen,
  chartType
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
  
  // Fetch real connections for this project
  const { connections, isLoading: connectionsLoading, isError: connectionsError } = useProjectConnections(projectId || '');
  
  // Dashboard loading states
  const dashboardLoading = connectionsLoading;
  const dashboardError = connectionsError;

  // Component state
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [xAxisColumn, setXAxisColumn] = useState<string>('');
  const [yAxisColumns, setYAxisColumns] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');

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
    return [];
  }, [connections]);

  // Get available tables from selected connection using schema API
  const { data: schemaData } = useSWR(
    selectedConnectionId && selectedConnectionId !== 'primary' && selectedConnectionId.trim() !== '' 
      ? `/api/getschema?connectionId=${selectedConnectionId}` 
      : null,
    async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) {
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

  // Get available columns from selected table
  const availableColumns = useMemo(() => {
    if (!selectedTable || !schemaData?.schema) return [];
    const table = schemaData.schema[selectedTable];
    if (table && Array.isArray(table.columns)) {
      return table.columns.map((col: { name: string; dataType: string }) => ({
        name: col.name,
        type: col.dataType
      }));
    }
    return [];
  }, [selectedTable, schemaData]);

  // Separate numeric and non-numeric columns
  const { numericColumns, nonNumericColumns } = useMemo(() => {
    const numeric: string[] = [];
    const nonNumeric: string[] = [];
    
    availableColumns.forEach((col: { name: string; type: string }) => {
      const isNumeric = ['integer', 'bigint', 'decimal', 'numeric', 'real', 'double precision', 'smallint', 'int', 'float', 'number'].includes(col.type.toLowerCase());
      if (isNumeric) {
        numeric.push(col.name);
      } else {
        nonNumeric.push(col.name);
      }
    });
    
    return { numericColumns: numeric, nonNumericColumns: nonNumeric };
  }, [availableColumns]);

  // Initialize widget data for editing
  useEffect(() => {
    if (isDialogOpen && mode === 'edit' && currentWidget && currentWidget.configs) {
      const configs = currentWidget.configs as unknown as ChartConfig;
      
      if (configs.connectionId) {
        setSelectedConnectionId(configs.connectionId);
      }
      
      if (configs.tableName) {
        setSelectedTable(configs.tableName);
      }
      
      if (configs.xAxisColumn) {
        setXAxisColumn(configs.xAxisColumn);
      }
      
      if (configs.yAxisColumns && Array.isArray(configs.yAxisColumns)) {
        setYAxisColumns(configs.yAxisColumns);
      }
      
      setDescription(currentWidget.description || '');
      setTitle(currentWidget.title || '');
    } else if (isDialogOpen && mode === 'create' && availableConnections.length > 0) {
      // For new widgets, auto-select the first available connection
      setSelectedConnectionId(availableConnections[0].id);
      setSelectedTable('');
      setXAxisColumn('');
      setYAxisColumns([]);
      setDescription('');
      setTitle('');
    }
  }, [currentWidget, mode, isDialogOpen, availableConnections]);

  // Force refresh widget data when dialog opens for editing
  useEffect(() => {
    if (isDialogOpen && mode === 'edit' && editingWidgetId && refreshWidget) {
      refreshWidget().catch((error) => {
        console.error('Chart config: Widget refresh failed:', error);
      });
    }
  }, [isDialogOpen, mode, editingWidgetId, refreshWidget]);

  // Reset form when connection or table changes
  useEffect(() => {
    if (mode === 'create') {
      setXAxisColumn('');
      setYAxisColumns([]);
    }
  }, [selectedConnectionId, selectedTable, mode]);

  // Limpiar yAxisColumns si cambian las columnas disponibles
  useEffect(() => {
    setYAxisColumns(prev => prev.filter(col => numericColumns.includes(col)));
  }, [numericColumns]);

  const handleYAxisChange = (column: string, checked: boolean) => {
    setYAxisColumns(prev => {
      const next = checked 
        ? [...prev, column]
        : prev.filter(col => col !== column);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!projectId) {
      throw new Error("No projectId found");
    }

    if (!selectedConnectionId) {
      throw new Error("No connection selected");
    }

    if (!selectedTable) {
      throw new Error("No table selected");
    }

    if (!xAxisColumn) {
      throw new Error("X-axis column is required");
    }

    if (yAxisColumns.length === 0) {
      throw new Error("At least one Y-axis column is required");
    }
    
    // Filtrar yAxisColumns para evitar columnas residuales
    const filteredYAxisColumns = yAxisColumns.filter(col => numericColumns.includes(col));
    const configs: ChartConfig = {
      connectionId: selectedConnectionId,
      tableName: selectedTable,
      xAxisColumn,
      yAxisColumns: filteredYAxisColumns,
      chartType
    };
    
    const widgetData = {
      projectId,
      type: "Charts",
      title: title || `${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`,
      description,
      configs,
    };

    await upsertWidgetAction(widgetData, currentWidget?.id);
    await revalidateProjectWidgets(projectId);
    onClose();
  };

  // Loading states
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
        <Label>Title <span className="text-red-500">*</span></Label>
        <Input
          placeholder={`Title for this ${chartType} chart widget`}
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="space-y-3">
        <Label>Description</Label>
        <Textarea
          placeholder={`Optional description for this ${chartType} chart widget`}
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

      {/* Table Selection */}
      {selectedConnectionId && availableTables.length > 0 && (
        <div className="space-y-3">
          <Label>Select Table <span className="text-red-500">*</span></Label>
          <Select value={selectedTable} onValueChange={setSelectedTable}>
            <SelectTrigger>
              <SelectValue placeholder="Select a table..." />
            </SelectTrigger>
            <SelectContent>
              {availableTables.map((table) => (
                <SelectItem key={table} value={table}>
                  {table.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Column Configuration */}
      {selectedTable && availableColumns.length > 0 && (
        <>
          {/* X-Axis Column */}
          <div className="space-y-3">
            <Label>X-Axis Column (Categories/Labels) <span className="text-red-500">*</span></Label>
            <Select value={xAxisColumn} onValueChange={setXAxisColumn}>
              <SelectTrigger>
                <SelectValue placeholder="Select column for X-axis..." />
              </SelectTrigger>
              <SelectContent>
                {nonNumericColumns.map((column) => (
                  <SelectItem key={column} value={column}>
                    {column}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Select a text/date column for categories or labels
            </p>
          </div>

          {/* Y-Axis Columns */}
          <div className="space-y-3">
            <Label>Y-Axis Columns (Values) <span className="text-red-500">*</span></Label>
            <div className="space-y-2 max-h-48 overflow-y-auto border rounded-md p-3">
              {numericColumns.length > 0 ? (
                numericColumns.map((column) => (
                  <div key={column} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={column}
                      checked={yAxisColumns.includes(column)}
                      onChange={(e) => handleYAxisChange(column, e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor={column} className="text-sm">
                      {column}
                    </label>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No numeric columns found in this table
                </p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Select one or more numeric columns for chart values
            </p>
          </div>
        </>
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
          disabled={!selectedConnectionId || !selectedTable || !xAxisColumn || yAxisColumns.length === 0}
        >
          {editingWidget ? `Update ${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart` : `Add ${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`}
        </Button>
      </div>
    </form>
  );
};
