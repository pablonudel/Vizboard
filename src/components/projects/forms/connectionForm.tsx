"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectionDraft, useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

type ConnectionFormValues = {
  title: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password?: string;
};

type Props = {
  initialData?: ConnectionDraft & { isExisting?: boolean };
  onClose: () => void;
};

export default function ConnectionForm({ initialData, onClose }: Props) {
  const addConnection = useProjectDraftStore((state) => state.addConnection);
  const updateConnection = useProjectDraftStore((state) => state.updateConnection);
  const editingConnectionId = useProjectDraftStore((state) => state.editingConnectionId);
  const validateConnection = useProjectDraftStore((state) => state.validateConnection);
  const restoreConnectionDraft = useProjectDraftStore((state) => state.restoreConnectionDraft); // <-- Debe existir en el store
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(!initialData?.isExisting);

  const validationSchema = useMemo(() => {
    const baseSchema = {
      title: z.string().min(1, "Connection title is required"),
      host: z.string().min(1, "Host is required"),
      port: z.coerce.number().min(1).max(65535),
      database: z.string().min(1, "Database is required"),
      user: z.string().min(1, "User is required"),
    };

    if (initialData?.isExisting) {
      return z.object({
        ...baseSchema,
        password: z.string().optional(),
      });
    } else {
      return z.object({
        ...baseSchema,
        password: z.string().min(1, "Password is required"),
      });
    }
  }, [initialData?.isExisting]);

  // Obtener todas las conexiones del draft
  const allConnections = useProjectDraftStore((state) => state.draft.connections);
  // Buscar la conexión editada si corresponde
  const liveConnection = editingConnectionId
    ? allConnections.find(c => c.id === editingConnectionId)
    : undefined;

  // Usar SIEMPRE los valores del draft para el form si existe la conexión
  const formValues = liveConnection ? {
    title: liveConnection.title || "",
    host: liveConnection.host || "",
    port: liveConnection.port || 5432,
    database: liveConnection.database || "",
    user: liveConnection.user || "",
    password: "",
  } : {
    title: initialData?.title || "",
    host: initialData?.host || "",
    port: initialData?.port || 5432,
    database: initialData?.database || "",
    user: initialData?.user || "",
    password: "",
  };

  const form = useForm<ConnectionFormValues>({
    resolver: zodResolver(validationSchema),
    defaultValues: formValues,
  });

  const onSubmit = async (values: ConnectionFormValues) => {
    setIsSubmitting(true);
    try {
      // Detectar si el usuario está cambiando el password en una conexión existente
      const isPasswordChange = initialData?.isExisting && showPasswordChange && values.password && values.password !== "";
      const connectionData = {
        title: values.title,
        host: values.host,
        port: values.port,
        database: values.database,
        user: values.user,
        password: initialData?.isExisting && !showPasswordChange 
          ? "KEEP_CURRENT_PASSWORD" 
          : values.password || "",
        isExisting: initialData?.isExisting || false
      };

      let connectionId = editingConnectionId;
      if (editingConnectionId) {
        // Si se cambia el password, forzar status a 'pending' y limpiar error antes de validar
        if (isPasswordChange) {
          updateConnection(editingConnectionId, { ...connectionData, status: "pending", error: undefined });
        } else {
          updateConnection(editingConnectionId, connectionData);
        }
      } else {
        connectionId = addConnection(connectionData);
      }
      // Esperar validación antes de cerrar el form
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
    <form
      key={
        liveConnection
          ? `${liveConnection.id}-${liveConnection.title}-${liveConnection.host}-${liveConnection.port}-${liveConnection.database}-${liveConnection.user}`
          : `new-${formValues.title}-${formValues.host}-${formValues.port}-${formValues.database}-${formValues.user}`
      }
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
    >
      {/* DEBUG: Mostrar estado y error de la conexión en tiempo real */}
      {liveConnection && (
        <div className="text-xs text-gray-500 mb-1">
          <strong>DEBUG:</strong> status: {liveConnection.status}, error: {String(liveConnection.error)}
        </div>
      )}
      {/* Banner de error de conexión */}
      {liveConnection && liveConnection.error && (
        <div className="bg-red-100 text-red-700 rounded px-3 py-2 text-sm font-semibold mb-2">
          {liveConnection.error}
        </div>
      )}
      {/* Indicador de status en tiempo real */}
      {liveConnection && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-semibold">Status:</span>
          <span className={`text-xs rounded px-2 py-1 ${
            liveConnection.status === "valid" ? "bg-green-100 text-green-700" :
            liveConnection.status === "invalid" ? "bg-red-100 text-red-700" :
            "bg-yellow-100 text-yellow-700"
          }`}>
            {liveConnection.status === "valid" ? "Valid" :
             liveConnection.status === "invalid" ? "Invalid" : "Pending"}
          </span>
        </div>
      )}

      <Input
        {...form.register("title")}
        placeholder="Connection Title"
        disabled={isSubmitting}
      />
      {form.formState.errors.title && (
        <span className="text-xs text-red-500">{form.formState.errors.title.message}</span>
      )}

      <Input
        {...form.register("host")}
        placeholder="Host"
        disabled={isSubmitting}
      />
      {form.formState.errors.host && (
        <span className="text-xs text-red-500">{form.formState.errors.host.message}</span>
      )}

      <Input
        {...form.register("port")}
        placeholder="Port"
        type="number"
        disabled={isSubmitting}
      />

      <Input
        {...form.register("database")}
        placeholder="Database"
        disabled={isSubmitting}
      />

      <Input
        {...form.register("user")}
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
            {...form.register("password")}
            placeholder="Password"
            type="password"
            disabled={isSubmitting}
          />
          {form.formState.errors.password && (
            <span className="text-xs text-red-500">{form.formState.errors.password.message}</span>
          )}
          {initialData?.isExisting && showPasswordChange && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowPasswordChange(false);
                form.setValue("password", "");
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
        <Button type="button" variant="ghost" onClick={() => {
          if (editingConnectionId) restoreConnectionDraft(editingConnectionId);
          onClose();
        }} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : editingConnectionId ? "Update" : "Add"}
        </Button>
      </div>
    </form>
  );
}