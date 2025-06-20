"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectionDraft, useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { Shield } from "lucide-react";
import { useState } from "react";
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

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(!initialData?.isExisting);

  // Obtener todas las conexiones del draft
  const allConnections = useProjectDraftStore((state) => state.draft.connections);
  // Buscar la conexión editada si corresponde
  const liveConnection = editingConnectionId
    ? allConnections.find(c => c.id === editingConnectionId)
    : undefined;

  // Si no hay liveConnection y no es nuevo, no renderizar
  if (!liveConnection && initialData?.isExisting) return null;

  // Handlers controlados
  const handleChange = (field: keyof ConnectionDraft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!liveConnection) return;
    let value: string | number = e.target.value;
    if (field === "port") value = Number(value);
    updateConnection(liveConnection.id, { [field]: value });
  };

  // Password controlado
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!liveConnection) return;
    updateConnection(liveConnection.id, { password: e.target.value });
  };

  // Cancelar: restaurar draft solo si es una conexión existente
  const handleCancel = () => {
    if (editingConnectionId && liveConnection?.isExisting) restoreConnectionDraft(editingConnectionId);
    onClose();
  };

  // Submit: toma los valores del draft
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      let connectionId = editingConnectionId;
      if (editingConnectionId) {
        if (isPasswordChange) {
          updateConnection(editingConnectionId, { ...connectionData, status: "pending", error: undefined });
        } else {
          updateConnection(editingConnectionId, connectionData);
        }
      } else {
        connectionId = addConnection(connectionData);
      }
      await validateConnection(connectionId!);
      toast.success(editingConnectionId ? "Connection updated successfully!" : "Connection added successfully!");
      onClose();
    } catch {
      toast.error("Failed to save connection");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input
        value={liveConnection?.title || ""}
        onChange={handleChange("title")}
        placeholder="Connection Title"
        disabled={isSubmitting}
      />
      <Input
        value={liveConnection?.host || ""}
        onChange={handleChange("host")}
        placeholder="Host"
        disabled={isSubmitting}
      />
      <Input
        value={liveConnection?.port || 5432}
        onChange={handleChange("port")}
        placeholder="Port"
        type="number"
        disabled={isSubmitting}
      />
      <Input
        value={liveConnection?.database || ""}
        onChange={handleChange("database")}
        placeholder="Database"
        disabled={isSubmitting}
      />
      <Input
        value={liveConnection?.user || ""}
        onChange={handleChange("user")}
        placeholder="User"
        disabled={isSubmitting}
      />
      {/* Password logic */}
      {initialData?.isExisting && !showPasswordChange ? (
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
            value={liveConnection?.password || ""}
            onChange={handlePasswordChange}
            placeholder="Password"
            type="password"
            disabled={isSubmitting}
          />
          {initialData?.isExisting && showPasswordChange && (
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