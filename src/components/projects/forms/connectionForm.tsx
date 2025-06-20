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

  // --- NUEVA IMPLEMENTACIÓN: Edición local, store global solo al guardar ---

  // Estado local para edición (tanto nueva como existente)
  const [editDraft, setEditDraft] = useState<ConnectionDraft | null>(null);

  // Al abrir el form, copiar la conexión a editar (o el draft local si es nuevo)
  useEffect(() => {
    if (isEdit && liveConnection) {
      setEditDraft({ ...liveConnection });
    } else if (!isEdit) {
      setEditDraft(null); // No usar en modo agregar
    }
  }, [isEdit, editingConnectionId, liveConnection]);

  // Si no hay liveConnection y no es nuevo, no renderizar
  if (isEdit && !liveConnection && initialData?.isExisting) return null;

  // Handlers controlados para edición local
  const handleChange = (field: keyof ConnectionDraft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isEdit) {
      if (!editDraft) return;
      let value: string | number = e.target.value;
      if (field === "port") value = Number(value);
      setEditDraft((prev) => prev ? { ...prev, [field]: value } : prev);
    } else {
      let value: string | number = e.target.value;
      if (field === "port") value = Number(value);
      setLocalDraft((prev) => ({ ...prev, [field]: value }));
    }
  };

  // Password controlado
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isEdit) {
      if (!editDraft) return;
      setEditDraft((prev) => prev ? { ...prev, password: e.target.value } : prev);
    } else {
      setLocalDraft((prev) => ({ ...prev, password: e.target.value }));
    }
  };

  // Cancelar: solo cerrar el modal, nunca tocar el store global
  const handleCancel = () => {
    onClose();
  };

  // Submit: solo al guardar se actualiza el store global
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) {
      if (!editDraft) return;
      setIsSubmitting(true);
      try {
        const isPasswordChange = initialData?.isExisting && showPasswordChange && editDraft.password && editDraft.password !== "";
        const connectionData = {
          title: editDraft.title,
          host: editDraft.host,
          port: Number(editDraft.port),
          database: editDraft.database,
          user: editDraft.user,
          password: initialData?.isExisting && !showPasswordChange 
            ? "KEEP_CURRENT_PASSWORD" 
            : editDraft.password || "",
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

  // Usar editDraft en modo edición, localDraft en modo agregar
  const formConnection = isEdit ? editDraft : localDraft;
  const hasPassword = !!formConnection?.password && formConnection.password !== "";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        value={formConnection?.title || ""}
        onChange={handleChange("title")}
        placeholder="Connection Title"
        disabled={isSubmitting}
      />
      <Input
        value={formConnection?.host || ""}
        onChange={handleChange("host")}
        placeholder="Host"
        disabled={isSubmitting}
      />
      <Input
        value={formConnection?.port || 5432}
        onChange={handleChange("port")}
        placeholder="Port"
        type="number"
        disabled={isSubmitting}
      />
      <Input
        value={formConnection?.database || ""}
        onChange={handleChange("database")}
        placeholder="Database"
        disabled={isSubmitting}
      />
      <Input
        value={formConnection?.user || ""}
        onChange={handleChange("user")}
        placeholder="User"
        disabled={isSubmitting}
      />
      {/* Password logic: layout idéntico a la edición de conexiones existentes */}
      {isEdit && formConnection?.isExisting && hasPassword && !showPasswordChange ? (
        <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
          <Shield className="h-4 w-4 text-green-600" />
          <span className="text-sm">Current password will be kept</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditDraft((prev) => prev ? { ...prev, password: "" } : prev);
              setShowPasswordChange(true);
            }}
            disabled={isSubmitting}
          >
            Change Password
          </Button>
        </div>
      ) : (
        <div>
          <Input
            value={showPasswordChange && formConnection?.password === "KEEP_CURRENT_PASSWORD" ? "" : formConnection?.password || ""}
            onChange={handlePasswordChange}
            placeholder="Password"
            type="password"
            disabled={isSubmitting}
          />
          {isEdit && formConnection?.isExisting && hasPassword && showPasswordChange && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditDraft((prev) => prev ? { ...prev, password: "KEEP_CURRENT_PASSWORD" } : prev);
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