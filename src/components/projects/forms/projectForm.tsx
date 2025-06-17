"use client"

import { createProjectWithConnections } from "@/app/actions/project/createProjectWithConnections";
import { updateProject } from "@/app/actions/project/updateProject";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { Pencil, Trash } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import ConnectionForm from "./connectionForm"; // Debes crear este componente

interface ProjectFormProps {
  onSuccess?: () => void;
  initialData?: {
    id?: string;
    title: string;
    description?: string | null;
    isPublic?: boolean;
    databases?: Array<{
      id?: string;
      title: string;
      host: string;
      port: number;
      database: string;
      user: string;
      password: string;
    }>;
  };
  mode?: 'create' | 'edit';
}

export function ProjectForm({ onSuccess, initialData, mode = 'create' }: ProjectFormProps) {
  const { data: session } = useSession();
  const router = useRouter();
  
  // Selecciona solo lo necesario por separado para evitar re-renders innecesarios
  const draft = useProjectDraftStore((state) => state.draft);
  const setDraft = useProjectDraftStore((state) => state.setDraft);
  const loadProject = useProjectDraftStore((state) => state.loadProject);
  const connections = useProjectDraftStore((state) => state.draft.connections);
  const editingConnectionId = useProjectDraftStore((state) => state.editingConnectionId);
  const setEditingConnectionId = useProjectDraftStore((state) => state.setEditingConnectionId);
  const removeConnection = useProjectDraftStore((state) => state.removeConnection);
  const clearDraft = useProjectDraftStore((state) => state.clearDraft);

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load initial data when in edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      loadProject({
        title: initialData.title,
        description: initialData.description,
        isPublic: initialData.isPublic,
        connections: initialData.databases,
      });
    } else if (mode === 'create') {
      // Clear draft when switching to create mode
      clearDraft();
    }
  }, [mode, initialData, loadProject, clearDraft]);

  // Formulario solo para los datos del proyecto
  const form = useForm({
    defaultValues: {
      title: draft.title,
      description: draft.description || "",
      isPublic: draft.isPublic || false,
    },
  });

  // Solo actualizamos el store, no el form en el onChange para evitar loops
  const handleProjectFieldChange = (field: string, value: string | boolean) => {
    setDraft({ [field]: value });
  };

  // --- Handle Form Submission ---
  const onSubmit = async () => {
    if (!session?.user?.id) {
      toast.error("User not authenticated. Please log in.");
      return;
    }
    
    if (!draft.title.trim()) {
      toast.error("Project title is required.");
      return;
    }
    
    // Permitir crear proyectos sin conexiones (modo borrador)
    // Para creación, si hay conexiones, al menos una debe ser válida
    if (mode === 'create' && connections.length > 0) {
      const validConnections = connections.filter(conn => conn.status === "valid");
      if (validConnections.length === 0) {
        toast.error("If you add connections, at least one must be valid to create a project.");
        return;
      }
    }
    
    setIsSubmitting(true);
    try {
      let result;

      if (mode === 'edit' && initialData?.id) {
        // Update existing project
        result = await updateProject({
          id: initialData.id,
          title: draft.title,
          description: draft.description,
          isPublic: draft.isPublic,
          connections: connections.map(conn => ({
            title: conn.title,
            host: conn.host,
            port: conn.port,
            database: conn.database,
            user: conn.user,
            password: conn.password,
          })),
        });
      } else {
        // Create new project
        result = await createProjectWithConnections({
          title: draft.title,
          description: draft.description,
          isPublic: draft.isPublic,
          userId: session.user.id,
          connections: connections, // Enviar todas las conexiones (todas son válidas)
        });
      }

      if (result.success) {
        clearDraft();
        router.refresh();
        if (onSuccess) onSuccess();
        toast.success(mode === 'edit' ? "Project updated successfully!" : "Project created successfully!");
        router.push("/projects");
      } else {
        toast.error(typeof result.error === "string" ? result.error : `Failed to ${mode} project`);
      }
    } catch {
      toast.error(`An unexpected error occurred during ${mode === 'edit' ? 'update' : 'creation'}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler para prevenir propagación de eventos de formularios anidados
  const handleFormSubmit = (e: React.FormEvent) => {
    // Solo procesar si el evento viene del formulario principal
    if (e.target === e.currentTarget) {
      form.handleSubmit(onSubmit)(e);
    } else {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // --- Popover handlers ---
  const handleEdit = (id: string) => {
    const connectionToEdit = connections.find((c) => c.id === id);
    console.log("handleEdit - clicked connection:", { id, connectionToEdit });
    setEditingConnectionId(id);
    setPopoverOpen(true);
  };
  const handleAdd = () => {
    setEditingConnectionId(null);
    setPopoverOpen(true);
  };
  const handleClose = () => {
    setPopoverOpen(false);
    setEditingConnectionId(null);
  };

  // Conexión en edición (si corresponde)
  const editingConnection = useMemo(() => {
    const connection = connections.find((c) => c.id === editingConnectionId);
    console.log("editingConnection memo - found connection:", { editingConnectionId, connection });
    return connection;
  }, [connections, editingConnectionId]);

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={handleFormSubmit}>
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={() => (
              <FormItem>
                <FormControl>
                  <input
                    type="text"
                    placeholder="Project Title *"
                    className="w-full text-3xl font-extrabold border-b-3 p-1 border-dotted focus:outline-none"
                    value={draft.title}
                    onChange={(e) => handleProjectFieldChange("title", e.target.value)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={() => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <textarea
                    className="w-full"
                    value={draft.description || ""}
                    onChange={(e) => handleProjectFieldChange("description", e.target.value)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Label>Databases *</Label>
          <ul className="mb-2">
            {connections.map((conn) => (
              <li key={conn.id} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <span>
                    {conn.title || conn.database}
                  </span>
                  <Badge 
                    variant={
                      conn.status === "valid" ? "default" : 
                      conn.status === "invalid" ? "destructive" : 
                      "secondary"
                    }
                    className="text-xs"
                  >
                    {conn.status === "valid" ? "Valid" : 
                     conn.status === "invalid" ? "Invalid" : 
                     "Pending"}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleEdit(conn.id)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeConnection(conn.id)}>
                    <Trash className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" className="w-full" onClick={handleAdd}>
                + Add Database
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-96">
              {/* Forzar re-mount del componente con key y solo renderizar cuando está abierto */}
              {popoverOpen && (
                <ConnectionForm 
                  key={editingConnectionId ? `edit-${editingConnectionId}` : 'new'} 
                  initialData={editingConnection} 
                  onClose={handleClose} 
                />
              )}
            </PopoverContent>
          </Popover>
          
          {/* Mensaje de ayuda para validación */}
          {mode === 'create' && connections.length > 0 && connections.filter(conn => conn.status === "valid").length === 0 && (
            <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded">
              ⚠️ You need at least one valid database connection to create a project. Please validate your connections.
            </p>
          )}
          
          {connections.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Valid connections: {connections.filter(conn => conn.status === "valid").length} / {connections.length}
            </p>
          )}
        </div>
        <Button
          type="submit"
          className="w-full"
          disabled={
            isSubmitting || 
            !draft.title.trim() || 
            // Solo requerir conexiones válidas si hay conexiones en modo creación
            (mode === 'create' && connections.length > 0 && connections.filter(conn => conn.status === "valid").length === 0)
          }
        >
          {isSubmitting 
            ? (mode === 'edit' ? "Updating Project..." : "Creating Project...") 
            : (mode === 'edit' ? "Update Project" : "Create Project")
          }
        </Button>
      </form>
    </Form>
  );
}