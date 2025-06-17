"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConnectionDraft, useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Define el schema de validación con zod
const connectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  host: z.string().min(1, "Host is required"),
  port: z.coerce.number().min(1, "Port is required"),
  database: z.string().min(1, "Database is required"),
  user: z.string().min(1, "User is required"),
  password: z.string().min(1, "Password is required"),
});

type ConnectionFormValues = z.infer<typeof connectionSchema>;

type Props = {
  initialData?: ConnectionDraft;
  onClose: () => void;
};

export default function ConnectionForm({ initialData, onClose }: Props) {
  console.log("ConnectionForm render - received initialData:", initialData);
  
  const addConnection = useProjectDraftStore((state) => state.addConnection);
  const updateConnection = useProjectDraftStore((state) => state.updateConnection);
  const editingConnectionId = useProjectDraftStore((state) => state.editingConnectionId);
  const validateConnection = useProjectDraftStore((state) => state.validateConnection);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ConnectionFormValues>({
    resolver: zodResolver(connectionSchema),
    defaultValues: {
      title: "",
      host: "",
      port: 5432,
      database: "",
      user: "",
      password: "",
    },
  });

  // Resetea el formulario cuando cambia initialData
  useEffect(() => {
    if (initialData) {
      // Pre-cargar todos los datos de la conexión para edición
      const resetData = {
        title: initialData.title || "",
        host: initialData.host || "",
        port: initialData.port || 5432,
        database: initialData.database || "",
        user: initialData.user || "",
        password: initialData.password || "",
      };
      
      form.reset(resetData);
    } else {
      // Valores por defecto para nueva conexión
      form.reset({
        title: "",
        host: "",
        port: 5432,
        database: "",
        user: "",
        password: "",
      });
    }
  }, [initialData, form, editingConnectionId]);

  const onSubmit = async (values: ConnectionFormValues) => {
    setIsSubmitting(true);
    
    try {
      let connectionId: string;
      const isUpdate = !!editingConnectionId;
      
      if (isUpdate) {
        updateConnection(editingConnectionId, values);
        connectionId = editingConnectionId;
      } else {
        connectionId = addConnection(values);
      }
      
      // Intentar validar la conexión
      try {
        const isValid = await validateConnection(connectionId);
        
        if (isValid) {
          toast.success(`Connection ${isUpdate ? 'updated' : 'added'} and validated successfully!`);
        } else {
          toast.warning(`Connection ${isUpdate ? 'updated' : 'added'} but validation failed. Please check the connection details.`);
        }
      } catch (validationError) {
        // Si la validación falla, todavía permitimos guardar la conexión
        toast.warning(`Connection ${isUpdate ? 'updated' : 'added'} but could not be validated. Please check the connection details.`);
        console.warn("Connection validation failed:", validationError);
      }
      
      // Siempre cerrar el popover después de guardar la conexión
      onClose();
    } catch (error) {
      toast.error("Failed to save connection. Please try again.");
      console.error("Error saving connection:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Evita que el evento se propague al formulario padre
    form.handleSubmit(onSubmit)(e);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          {...form.register("title")}
          placeholder="Connection Title"
          className="w-full"
        />
        {form.formState.errors.title && (
          <span className="text-xs text-red-500">{form.formState.errors.title.message}</span>
        )}
      </div>
      <div>
        <Input
          {...form.register("host")}
          placeholder="Host"
          className="w-full"
        />
        {form.formState.errors.host && (
          <span className="text-xs text-red-500">{form.formState.errors.host.message}</span>
        )}
      </div>
      <div>
        <Input
          {...form.register("port")}
          placeholder="Port"
          type="number"
          className="w-full"
        />
        {form.formState.errors.port && (
          <span className="text-xs text-red-500">{form.formState.errors.port.message}</span>
        )}
      </div>
      <div>
        <Input
          {...form.register("database")}
          placeholder="Database"
          className="w-full"
        />
        {form.formState.errors.database && (
          <span className="text-xs text-red-500">{form.formState.errors.database.message}</span>
        )}
      </div>
      <div>
        <Input
          {...form.register("user")}
          placeholder="User"
          className="w-full"
        />
        {form.formState.errors.user && (
          <span className="text-xs text-red-500">{form.formState.errors.user.message}</span>
        )}
      </div>
      <div>
        <Input
          {...form.register("password")}
          placeholder="Password"
          type="password"
          className="w-full"
        />
        {form.formState.errors.password && (
          <span className="text-xs text-red-500">{form.formState.errors.password.message}</span>
        )}
      </div>
      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
        >
          Cancel
        </Button>
        <Button 
          type="submit"
          disabled={isSubmitting}
          onClick={(e) => {
            e.stopPropagation(); // Evita propagación al formulario padre
          }}
        >
          {isSubmitting ? "Validating..." : (editingConnectionId ? "Update & Validate" : "Add & Validate")}
        </Button>
      </div>
    </form>
  );
}
