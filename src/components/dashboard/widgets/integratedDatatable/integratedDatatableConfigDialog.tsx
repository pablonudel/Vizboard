import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { useProjectConnections } from '@/hooks/projects/useProjectConnections';
import { upsertWidgetAction } from '@/app/actions/dashboard/upsertWidget';
import { revalidateProjectWidgets } from '@/hooks/dashboard';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";

// Puedes ajustar los tipos según tu modelo real
interface ConnectionOption {
  id: string;
  title: string;
}

interface CompatibleTablesResponse {
  compatibleTables: string[];
  details: Record<string, { columns: { name: string; type: string }[] }>;
}

const IntegratedDatatableConfigDialog = ({
  editingWidget,
  onClose,
  isDialogOpen
}: {
  editingWidget: any;
  onClose: () => void;
  isDialogOpen?: boolean;
}) => {
  const projectData = useProjectData();
  const projectId = projectData?.id;
  const { connections } = useProjectConnections(projectId || "");

  // Inicializar config si estamos editando
  const initialConfig = editingWidget?.configs || {};
  const [selectedConnections, setSelectedConnections] = useState<string[]>(initialConfig.connectionIds || []);
  const [compatibleTables, setCompatibleTables] = useState<string[]>([]);
  const [selectedTables, setSelectedTables] = useState<string[]>(initialConfig.tables || (initialConfig.table ? [initialConfig.table] : []));

  // Fetch tablas compatibles cuando cambian las conexiones seleccionadas
  useEffect(() => {
    if (selectedConnections.length < 2) {
      setCompatibleTables([]);
      setSelectedTables([]);
      return;
    }
    fetch("/api/compatible-tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionIds: selectedConnections })
    })
      .then(res => res.json())
      .then((data: CompatibleTablesResponse) => {
        setCompatibleTables(data.compatibleTables || []);
        setSelectedTables(prev => prev.filter(t => data.compatibleTables.includes(t)));
      });
  }, [selectedConnections]);

  const handleSave = async () => {
    if (selectedConnections.length < 2 || selectedTables.length === 0) return;
    // Construir la configuración a guardar
    const configs = { connectionIds: selectedConnections, tables: selectedTables };
    await upsertWidgetAction({
      type: "Integrated DataTable",
      title: `Integración: ${selectedTables.join(", ")}`,
      configs,
      projectId: projectId,
      // ...otros campos necesarios (orden, etc.)
    }, editingWidget?.id);
    await revalidateProjectWidgets(projectId);
    onClose();
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Integrated DataTable</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <div className="font-medium mb-1">Select Connections</div>
            <ScrollArea className={`w-full bg-sidebar rounded-md ${connections.length > 4 ? 'pb-6' : ''}`}>
              <div className="space-y-3 p-6 max-h-48">
                {connections.map((conn: ConnectionOption, index: number) => (
                  <div key={conn.id} className="space-y-3">
                    {index !== 0 && <hr className="border-muted" />}
                    <div className="flex gap-3 items-center">
                      <Switch
                        id={conn.id}
                        checked={selectedConnections.includes(conn.id)}
                        onCheckedChange={checked => {
                          setSelectedConnections(prev =>
                            checked ? [...prev, conn.id] : prev.filter(id => id !== conn.id)
                          );
                        }}
                      />
                      <label htmlFor={conn.id} className="cursor-pointer">{conn.title}</label>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          {selectedConnections.length < 2 && (
            <div className="text-xs text-muted-foreground mt-1">Select at least two connections</div>
          )}
          {selectedConnections.length >= 2 && (
            compatibleTables.length === 0 ? 
            "No compatible tables for the selected connections" : 
            <div>
              <div className="font-medium mb-1">Select Tables</div>
              <ScrollArea className={`w-full bg-sidebar rounded-md ${compatibleTables.length > 4 ? 'pb-6' : ''}`}>
                <div className="space-y-3 p-6 max-h-48">
                  {compatibleTables.map((table, index) => (
                    <div key={table} className="space-y-3">
                      {index !== 0 && <hr className="border-muted" />}
                      <div className="flex gap-3 items-center">
                        <Switch
                          id={table}
                          checked={selectedTables.includes(table)}
                          onCheckedChange={checked => {
                            setSelectedTables(prev =>
                              checked ? [...prev, table] : prev.filter(t => t !== table)
                            );
                          }}
                        />
                        <label htmlFor={table} className="cursor-pointer">{table}</label>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
          </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={selectedConnections.length < 2 || selectedTables.length === 0}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default IntegratedDatatableConfigDialog;
