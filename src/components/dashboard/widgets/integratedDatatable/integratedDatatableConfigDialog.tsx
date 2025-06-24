import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useProjectData } from "@/components/providers/ProjectDataProvider";
import { useProjectConnections } from '@/hooks/projects/useProjectConnections';
import { upsertWidgetAction } from '@/app/actions/dashboard/upsertWidget';
import { revalidateProjectWidgets } from '@/hooks/dashboard';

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
  mode,
  editingWidget,
  editingWidgetId,
  onClose,
  isDialogOpen
}: {
  mode: string;
  editingWidget: any;
  editingWidgetId: string | null;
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
  const [selectedTable, setSelectedTable] = useState<string>(initialConfig.table || "");
  const [loadingTables, setLoadingTables] = useState(false);

  // Fetch tablas compatibles cuando cambian las conexiones seleccionadas
  useEffect(() => {
    if (selectedConnections.length < 2) {
      setCompatibleTables([]);
      setSelectedTable("");
      return;
    }
    setLoadingTables(true);
    fetch("/api/integrated-datatable/compatible-tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionIds: selectedConnections })
    })
      .then(res => res.json())
      .then((data: CompatibleTablesResponse) => {
        setCompatibleTables(data.compatibleTables || []);
        if (!data.compatibleTables.includes(selectedTable)) setSelectedTable("");
      })
      .finally(() => setLoadingTables(false));
  }, [selectedConnections]);

  const handleSave = async () => {
    if (selectedConnections.length < 2 || !selectedTable) return;
    // Construir la configuración a guardar
    const configs = { connectionIds: selectedConnections, table: selectedTable };
    // Si estamos editando, pasar el id, si no, crear nuevo
    await upsertWidgetAction({
      type: "Integrated DataTable",
      title: `Integración: ${selectedTable}`,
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
          <DialogTitle>Configurar Datatable Integrada</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <div className="font-medium mb-1">Conexiones a integrar</div>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
              {connections.map((conn: any) => (
                <label key={conn.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedConnections.includes(conn.id)}
                    onCheckedChange={checked => {
                      setSelectedConnections(prev =>
                        checked ? [...prev, conn.id] : prev.filter(id => id !== conn.id)
                      );
                    }}
                  />
                  <span>{conn.title}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="font-medium mb-1">Tabla a integrar</div>
            <Select
              value={selectedTable}
              onValueChange={setSelectedTable}
              disabled={compatibleTables.length === 0 || loadingTables}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={loadingTables ? "Cargando tablas..." : "Selecciona una tabla"} />
              </SelectTrigger>
              <SelectContent>
                {compatibleTables.map(table => (
                  <SelectItem key={table} value={table}>{table}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedConnections.length < 2 && (
              <div className="text-xs text-muted-foreground mt-1">Selecciona al menos dos conexiones.</div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={selectedConnections.length < 2 || !selectedTable}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default IntegratedDatatableConfigDialog;
