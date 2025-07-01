import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { useProjectConnections } from '@/hooks/projects/useProjectConnections';
import { upsertWidgetAction } from '@/app/actions/dashboard/upsertWidget';
import { revalidateProjectWidgets } from '@/hooks/dashboard';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea"
import { Widget } from "@prisma/client";

interface WidgetConfig {
  [key: string]: any;
}
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/contexts/language-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Database, Table, FileText, CheckCircle, AlertCircle, Loader2, ChevronRight, Link, DatabaseIcon } from 'lucide-react';

// Puedes ajustar los tipos según tu modelo real
interface ConnectionOption {
  id: string;
  title: string;
}

interface CompatibleTablesResponse {
  compatibleTables: string[];
  details: Record<string, { columns: { name: string; type: string }[] }>;
}

interface IntegratedDatatableConfig extends WidgetConfig {
  connectionIds: string[];
  tables: string[];
}

const IntegratedDatatableConfigDialog = ({
  editingWidget,
  onClose,
  isDialogOpen
}: {
  editingWidget?: Widget | null;
  onClose: () => void;
  isDialogOpen?: boolean;
}) => {
  const projectData = useProjectData();
  const { t } = useLanguage();
  const projectId = projectData?.id;
  const { connections, isLoading: connectionsLoading, isError: connectionsError } = useProjectConnections(projectId || "");

  // Inicializar config si estamos editando
  const initialConfig = (editingWidget?.configs as IntegratedDatatableConfig) || {};
  const [selectedConnections, setSelectedConnections] = useState<string[]>(initialConfig.connectionIds || []);
  const [compatibleTables, setCompatibleTables] = useState<string[]>([]);
  const [selectedTables, setSelectedTables] = useState<string[]>(initialConfig.tables || []);
  const [widgetDescription, setWidgetDescription] = useState<string>(editingWidget?.description || "");
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  const [title, setTitle] = useState(editingWidget?.title || '');

  // Fetch tablas compatibles cuando cambian las conexiones seleccionadas
  useEffect(() => {
    if (selectedConnections.length < 2) {
      setCompatibleTables([]);
      setSelectedTables([]);
      return;
    }
    
    setIsLoadingTables(true);
    fetch("/api/compatible-tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionIds: selectedConnections })
    })
      .then(res => res.json())
      .then((data: CompatibleTablesResponse) => {
        setCompatibleTables(data.compatibleTables || []);
        setSelectedTables(prev => Array.isArray(data.compatibleTables) ? prev.filter(t => data.compatibleTables.includes(t)) : []);
      })
      .catch(error => {
        console.error('Error fetching compatible tables:', error);
      })
      .finally(() => {
        setIsLoadingTables(false);
      });
  }, [selectedConnections]);

  const handleSave = async () => {
    if (selectedConnections.length < 2 || selectedTables.length === 0) return;
    if (!title.trim()) return;
    const configs = { connectionIds: selectedConnections, tables: selectedTables };
    await upsertWidgetAction({
      type: "Integrated DataTable",
      title: title.trim(),
      description: widgetDescription,
      configs,
      projectId: projectId,
    }, editingWidget?.id);
    await revalidateProjectWidgets(projectId);
    onClose();
  };

  // Loading states
  if (connectionsLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-muted-foreground">Loading connections...</span>
        </div>
      </div>
    );
  }

  if (connectionsError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Error loading connections: {connectionsError}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()} // Previene que el click burbujee y active el ordenamiento
      >
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg border bg-purple-500/10 text-purple-600 border-purple-200">
              <Link className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl font-semibold">
                {t('multi_db_widget_config_title')}
              </DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  <DatabaseIcon className="h-3 w-3 mr-1" />
                  Multi-Database
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>
        
        <div className="overflow-y-auto max-h-[calc(90vh-140px)] pr-2 space-y-6 flex-1">
          {/* Help Section */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>{t('multi_db_widget_help_title')}</strong><br/>
              {t('multi_db_widget_help_1')}<br/>
              {t('multi_db_widget_help_2')}
            </AlertDescription>
          </Alert>

          {/* Title Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5" />
                Widget Title <span className="text-red-500">*</span>
              </CardTitle>
              <CardDescription>
                Enter a title for this integrated datatable widget (displayed above the table)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <input
                type="text"
                className="input input-bordered w-full min-h-[40px] rounded px-3 py-2 border"
                placeholder="Widget title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                maxLength={100}
              />
            </CardContent>
          </Card>

          {/* Description Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5" />
                Widget Description
              </CardTitle>
              <CardDescription>
                Add an optional description to help identify this integrated datatable widget
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                className="w-full border rounded-md px-3 py-2"
                value={widgetDescription}
                onChange={e => setWidgetDescription(e.target.value)}
                placeholder="Enter widget description (optional)"
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Connections Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Database className="h-5 w-5" />
                Select Database Connections
                <Badge variant="destructive" className="text-xs">Required</Badge>
              </CardTitle>
              <CardDescription>
                Choose at least two database connections to integrate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-48 w-full rounded-md border">
                <div className="p-4 space-y-3">
                  {connections.map((conn: ConnectionOption, index: number) => (
                    <div key={conn.id} className="space-y-3">
                      {index !== 0 && <Separator />}
                      <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                        <Switch
                          id={conn.id}
                          checked={selectedConnections.includes(conn.id)}
                          onCheckedChange={checked => {
                            setSelectedConnections(prev =>
                              checked ? [...prev, conn.id] : prev.filter(id => id !== conn.id)
                            );
                          }}
                        />
                        <Label htmlFor={conn.id} className="flex-1 cursor-pointer font-medium">
                          {conn.title}
                        </Label>
                        {selectedConnections.includes(conn.id) && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="mt-3 text-sm text-muted-foreground">
                {selectedConnections.length} of {connections.length} connections selected
              </div>
              {selectedConnections.length < 2 && (
                <div className="mt-2 text-xs text-amber-600">
                  Select at least two connections to continue
                </div>
              )}
            </CardContent>
          </Card>

          {/* Compatible Tables */}
          {selectedConnections.length >= 2 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Table className="h-5 w-5" />
                  Select Compatible Tables
                  <Badge variant="destructive" className="text-xs">Required</Badge>
                </CardTitle>
                <CardDescription>
                  Choose tables that exist in all selected databases with compatible schemas
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingTables ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-muted-foreground">Finding compatible tables...</span>
                    </div>
                  </div>
                ) : compatibleTables.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {t('multi_db_widget_no_compatible_tables')}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <div className="text-xs text-muted-foreground mb-3">
                      {t('multi_db_widget_tables_help')}
                    </div>
                    <ScrollArea className="h-48 w-full rounded-md border">
                      <div className="p-4 space-y-3">
                        {compatibleTables.map((table, index) => (
                          <div key={table} className="space-y-3">
                            {index !== 0 && <Separator />}
                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                              <Switch
                                id={table}
                                checked={selectedTables.includes(table)}
                                onCheckedChange={checked => {
                                  setSelectedTables(prev =>
                                    checked ? [...prev, table] : prev.filter(t => t !== table)
                                  );
                                }}
                              />
                              <Label htmlFor={table} className="flex-1 cursor-pointer font-medium">
                                {table}
                              </Label>
                              {selectedTables.includes(table) && (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    <div className="mt-3 text-sm text-muted-foreground">
                      {selectedTables.length} of {compatibleTables.length} compatible tables selected
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="pt-4 border-t bg-background sticky bottom-0 z-10">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={selectedConnections.length < 2 || selectedTables.length === 0}
            className="min-w-[140px]"
          >
            {editingWidget ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Update Widget
              </>
            ) : (
              <>
                <ChevronRight className="h-4 w-4 mr-2" />
                Create Widget
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default IntegratedDatatableConfigDialog;
