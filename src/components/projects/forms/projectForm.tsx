"use client"

import { createProjectWithConnections, updateProject } from "@/app/actions/project";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { Pencil, Trash } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConnectionForm from "./connectionForm";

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

  const draft = useProjectDraftStore((state) => state.draft);
  const connections = useProjectDraftStore((state) => state.draft.connections);
  const setDraft = useProjectDraftStore((state) => state.setDraft);
  const loadProject = useProjectDraftStore((state) => state.loadProject);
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
        connections: initialData.databases?.map(db => ({
          ...db,
          isExisting: true,
        })),
      });
    } else if (mode === 'create') {
      clearDraft();
    }
  }, [mode, initialData, loadProject, clearDraft]);

  const onSubmit = async () => {
    if (!session?.user?.id || !draft.title.trim()) {
      toast.error("Missing required data");
      return;
    }
    
    setIsSubmitting(true);
    try {
      let result;

      if (mode === 'edit' && initialData?.id) {
        result = await updateProject({
          id: initialData.id,
          title: draft.title,
          description: draft.description,
          isPublic: draft.isPublic,
          connections: connections.map(conn => ({
            id: conn.id,
            title: conn.title,
            host: conn.host,
            port: conn.port,
            database: conn.database,
            user: conn.user,
            password: conn.password,
            isExisting: conn.isExisting,
          })),
        });
      } else {
        result = await createProjectWithConnections({
          title: draft.title,
          description: draft.description,
          isPublic: draft.isPublic ?? false,
          userId: session.user.id,
          connections: connections,
        });
      }

      if (result.success) {
        clearDraft();
        toast.success(`Project ${mode === 'edit' ? 'updated' : 'created'} successfully!`);
        if (onSuccess) onSuccess();
        router.push("/projects");
      } else {
        // Si el error es un objeto (por ejemplo, ZodError), mostrar su mensaje, si no, mostrar el string
        const errorMsg = typeof result.error === "string"
          ? result.error
          : (result.error?.message || `Failed to ${mode} project`);
        toast.error(errorMsg);
      }
    } catch {
      toast.error(`An unexpected error occurred`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (id: string) => {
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
    // Refuerzo: limpiar draft al cerrar/cancelar en modo edición
    if (mode === 'edit') {
      clearDraft();
      if (initialData) {
        loadProject({
          title: initialData.title,
          description: initialData.description,
          isPublic: initialData.isPublic,
          connections: initialData.databases?.map(db => ({
            ...db,
            isExisting: true,
          })),
        });
      }
    }
  };

  // Al editar, nunca pasar 'KEEP_CURRENT_PASSWORD' al form, siempre string vacío
  const editingConnection = connections.find((c) => c.id === editingConnectionId)
    ? { ...connections.find((c) => c.id === editingConnectionId)!, password: (connections.find((c) => c.id === editingConnectionId)!.password === "KEEP_CURRENT_PASSWORD" ? "" : connections.find((c) => c.id === editingConnectionId)!.password) }
    : undefined;

  return (
    <div className="space-y-6">
      <input
        type="text"
        placeholder="Project Title *"
        className="w-full text-3xl font-extrabold border-b-3 p-1 border-dotted focus:outline-none"
        value={draft.title}
        onChange={(e) => setDraft({ title: e.target.value })}
      />
      
      <textarea
        placeholder="Description"
        className="w-full p-2 border rounded"
        value={draft.description || ""}
        onChange={(e) => setDraft({ description: e.target.value })}
      />

      <div>
        <Label>Databases</Label>
        {connections.length > 0 && (
          <ul className="mb-2 space-y-1">
            {connections.map((conn) => {
              return (
                <li key={`${conn.id}-${conn.status}-${Date.now()}`} className="flex items-center justify-between py-2 px-3 border rounded">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{conn.title || conn.database}</span>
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
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="sm" onClick={() => handleEdit(conn.id)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeConnection(conn.id)}>
                    <Trash className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </li>
              );
            })}
          </ul>
        )}
        
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" className="w-full" onClick={handleAdd}>
              + Add Database
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96">
            {popoverOpen && (
              <ConnectionForm 
                initialData={editingConnection} 
                onClose={handleClose} 
              />
            )}
          </PopoverContent>
        </Popover>
        
        {connections.length > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            Valid connections: {connections.filter(conn => conn.status === "valid").length} / {connections.length}
            {connections.some(conn => conn.status === "pending") && (
              <span className="text-amber-600 ml-2">• Validating...</span>
            )}
          </p>
        )}
      </div>

      <Button
        onClick={onSubmit}
        className="w-full"
        disabled={isSubmitting || !draft.title.trim()}
      >
        {isSubmitting 
          ? `${mode === 'edit' ? 'Updating' : 'Creating'} Project...`
          : `${mode === 'edit' ? 'Update' : 'Create'} Project`
        }
      </Button>
    </div>
  );
}