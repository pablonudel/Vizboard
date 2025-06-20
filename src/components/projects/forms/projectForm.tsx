"use client"

import { createProjectWithConnections, updateProject } from "@/app/actions/project";
import { Button } from "@/components/ui/button";
import { useProjectDraftStore } from "@/store/projects/projectDraftStore";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import ProjectConnectionsManager from "./ProjectConnectionsManager";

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
  const setDraft = useProjectDraftStore((state) => state.setDraft);
  const loadProject = useProjectDraftStore((state) => state.loadProject);
  const clearDraft = useProjectDraftStore((state) => state.clearDraft);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const didInit = useRef(false);

  // Inicializar draft solo la primera vez en modo edición
  useEffect(() => {
    if (mode === 'edit' && initialData && !didInit.current) {
      loadProject({
        title: initialData.title,
        description: initialData.description,
        isPublic: initialData.isPublic,
        connections: initialData.databases?.map(db => ({
          ...db,
          isExisting: true,
        })),
      });
      didInit.current = true;
    } else if (mode === 'create' && !didInit.current) {
      clearDraft();
      didInit.current = true;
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
          connections: draft.connections.map(conn => ({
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
          connections: draft.connections,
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

      {/* Manejo robusto y unificado de conexiones */}
      <ProjectConnectionsManager />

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