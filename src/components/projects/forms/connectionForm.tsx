"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectionDraft, useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Props = {
  initialData?: ConnectionDraft & { isExisting?: boolean };
  onClose: () => void;
};

export default function ConnectionForm({ initialData, onClose }: Props) {
  const addConnection = useProjectDraftStore((state) => state.addConnection);
  const updateConnection = useProjectDraftStore((state) => state.updateConnection);
  const editingConnectionId = useProjectDraftStore((state) => state.editingConnectionId);
  const validateConnection = useProjectDraftStore((state) => state.validateConnection);
  const restoreConnectionDraft = useProjectDraftStore((state) => state.restoreConnectionDraft);
  const removeConnection = useProjectDraftStore((state) => state.removeConnection);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(!initialData?.isExisting);

  // Obtener todas las conexiones del draft
  const allConnections = useProjectDraftStore((state) => state.draft.connections);
  // Buscar la conexión editada si corresponde
  const liveConnection = editingConnectionId
    ? allConnections.find(c => c.id === editingConnectionId)
    : undefined;

  // Determinar si estamos en modo edición o creación
  const isEdit = !!editingConnectionId;

  // Draft local para modo "add" (cuando editingConnectionId es null)
  const [localDraft, setLocalDraft] = useState<ConnectionDraft>({
    id: "temp-" + Math.random().toString(36).slice(2),
    title: "",
    host: "",
    port: 5432,
    database: "",
    user: "",
    password: "",
    status: "pending",
    isExisting: false,
  });
  const connection = isEdit ? liveConnection : localDraft;

  // Calcular si la conexión ya tiene un password guardado (aplica a nuevas y existentes)
  const hasPassword = !!connection?.password && connection.password !== "";
  const showKeepPasswordUI = isEdit && hasPassword && !showPasswordChange;

  // Resetear draft local cada vez que se abre el form en modo "add"
  useEffect(() => {
    if (!editingConnectionId) {
      setLocalDraft({
        id: "temp-" + Math.random().toString(36).slice(2),
        title: "",
        host: "",
        port: 5432,
        database: "",
        user: "",
        password: "",
        status: "pending",
        isExisting: false,
      });
    }
  }, [editingConnectionId]);

  // Si no hay liveConnection y no es nuevo, no renderizar
  if (isEdit && !liveConnection && initialData?.isExisting) return null;

  // Handlers controlados
  const handleChange = (field: keyof ConnectionDraft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isEdit) {
      if (!liveConnection) return;
      let value: string | number = e.target.value;
      if (field === "port") value = Number(value);
      updateConnection(liveConnection.id, { [field]: value });
    } else {
      let value: string | number = e.target.value;
      if (field === "port") value = Number(value);
      setLocalDraft((prev) => ({ ...prev, [field]: value }));
    }
  };

  // Password controlado
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isEdit) {
      if (!liveConnection) return;
      updateConnection(liveConnection.id, { password: e.target.value });
    } else {
      setLocalDraft((prev) => ({ ...prev, password: e.target.value }));
    }
  };

  // Deep comparison utility for cancel/restore logic
  function isObject(obj: unknown): obj is Record<string, unknown> {
    return typeof obj === "object" && obj !== null && !Array.isArray(obj);
  }

  function deepEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (typeof a !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (isObject(a) && isObject(b)) {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (const key of keysA) {
        // Special handling for password: treat undefined and empty string as equal if both falsy
        if (key === "password") {
          if (((a[key] as string) || "") !== ((b[key] as string) || "")) return false;
        } else {
          if (!deepEqual(a[key], b[key])) return false;
        }
      }
      return true;
    }
    return false;
  }

  // Cancelar: restaurar draft solo si es una conexión existente, si es nueva (draft local o draft global), solo salir del modo edición
  const handleCancel = () => {
    if (isEdit && editingConnectionId) {
      if (liveConnection?.isExisting) {
        const backup = useProjectDraftStore.getState().originalConnections?.[editingConnectionId];
        // Solo restaurar si el draft NO está en estado 'invalid' (si está invalid, el usuario debe corregirlo manualmente)
        if (backup && liveConnection.status !== "invalid") {
          const hasChanges = !deepEqual(backup, liveConnection);
          if (hasChanges) {
            restoreConnectionDraft(editingConnectionId);
          }
        }
        // Si no hay backup, o el draft está invalid, no restaurar nada
      }
      // Para conexiones nuevas, solo salir del modo edición (no eliminar)
    }
    // Siempre cerrar el modal/form
    onClose();
  };

  // Submit: toma los valores del draft
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) {
      if (!liveConnection) return;
      setIsSubmitting(true);
      try {
        const isPasswordChange = initialData?.isExisting && showPasswordChange && liveConnection.password && liveConnection.password !== "";
        const connectionData = {
          title: liveConnection.title,
          host: liveConnection.host,
          port: Number(liveConnection.port),
          database: liveConnection.database,
          user: liveConnection.user,
          password: initialData?.isExisting && !showPasswordChange 
            ? "KEEP_CURRENT_PASSWORD" 
            : liveConnection.password || "",
          isExisting: initialData?.isExisting || false
        };
        const connectionId = editingConnectionId;
        if (editingConnectionId) {
          if (isPasswordChange) {
            updateConnection(editingConnectionId, { ...connectionData, status: "pending", error: undefined });
          } else {
            updateConnection(editingConnectionId, connectionData);
          }
        }
        await validateConnection(connectionId!);
        toast.success("Connection updated successfully!");
        onClose();
      } catch {
        toast.error("Failed to save connection");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Modo agregar
      setIsSubmitting(true);
      try {
        const connectionId = addConnection(localDraft);
        await validateConnection(connectionId);
        toast.success("Connection added successfully!");
        onClose();
      } catch {
        toast.error("Failed to add connection");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        value={connection?.title || ""}
        onChange={handleChange("title")}
        placeholder="Connection Title"
        disabled={isSubmitting}
      />
      <Input
        value={connection?.host || ""}
        onChange={handleChange("host")}
        placeholder="Host"
        disabled={isSubmitting}
      />
      <Input
        value={connection?.port || 5432}
        onChange={handleChange("port")}
        placeholder="Port"
        type="number"
        disabled={isSubmitting}
      />
      <Input
        value={connection?.database || ""}
        onChange={handleChange("database")}
        placeholder="Database"
        disabled={isSubmitting}
      />
      <Input
        value={connection?.user || ""}
        onChange={handleChange("user")}
        placeholder="User"
        disabled={isSubmitting}
      />
      {/* Password logic: layout idéntico a la edición de conexiones existentes */}
      {isEdit && hasPassword && !showPasswordChange ? (
        <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
          <Shield className="h-4 w-4 text-green-600" />
          <span className="text-sm">Current password will be kept</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPasswordChange(true)}
            disabled={isSubmitting}
          >
            Change Password
          </Button>
        </div>
      ) : (
        <div>
          <Input
            value={connection?.password || ""}
            onChange={handlePasswordChange}
            placeholder="Password"
            type="password"
            disabled={isSubmitting}
          />
          {isEdit && hasPassword && showPasswordChange && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (liveConnection) updateConnection(liveConnection.id, { password: "" });
                setShowPasswordChange(false);
              }}
              disabled={isSubmitting}
              className="mt-2"
            >
              Keep Current Password
            </Button>
          )}
        </div>
      )}
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : editingConnectionId ? "Update" : "Add"}
        </Button>
      </div>
    </form>
  );
}