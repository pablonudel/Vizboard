"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectListItem } from "@/lib/projects/types";
import { Calendar, ChartNoAxesCombined, Check, Database, FileJson, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { DeleteProjectDialog } from "../dialogs/deleteProjectDialog";
import { ProjectDropdownMenu } from "./ProjectDropdownMenu";
import { useProjectsStore } from "@/store/projects/projectsStore";
import { useLanguage } from "@/contexts/language-context";

interface ProjectCardProps extends ProjectListItem {
  onEdit?: (project: ProjectListItem) => void;
  onDelete?: (projectId: string) => void;
  onShare?: (project: ProjectListItem) => void;
  onRevalidate?: (projectId: string) => void;
  onRegenerateSchemas?: (projectId: string) => void;
  // Nuevo: notificar cambios al padre
  onProjectUpdate?: (project: ProjectListItem) => void;
  // Extended fields for UI
  totalSchemas?: number;
  validSchemas?: number;
  widgetCount?: number;
}

export function ProjectCard(project: ProjectCardProps) {
  // Mejorar tipado del estado local
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRegeneratingSchemas, setIsRegeneratingSchemas] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const updateProject = useProjectsStore((state) => state.updateProject);
  const { t } = useLanguage();

  // Eliminar localProject, usar siempre el prop project (que debe venir del store)

  // Sincronizar localProject si el prop cambia, pero solo si el diálogo NO está abierto
  useEffect(() => {
    if (!dialogOpen) {
      // Always clone the project prop to break reference equality
      // setLocalProject({ ...project });
    }
  }, [project, dialogOpen]);

  // Type assertion to access extended ProjectListItem fields (TypeScript compilation issue workaround)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const projectData = project as any;

  const handleEdit = () => {
    project.onEdit?.(project);
  };

  const handleDelete = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await project.onDelete?.(project.id);
      setIsDeleteDialogOpen(false);
    } catch {
      toast.error(t("project_deleted_failed") || "Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    if ((project.validConnections || 0) === 0) {
      toast.error(t("no_valid_connections") || "Cannot share project without valid database connections");
      return;
    }
    project.onShare?.(project);
  };

  const handleRevalidate = () => {
    project.onRevalidate?.(project.id);
  };

  const handleRegenerateSchemas = async () => {
    if ((project.validConnections || 0) === 0) {
      toast.error(t("no_valid_connections") || "No valid database connections found for schema regeneration");
      return;
    }
    
    if (isRegeneratingSchemas) return;
    
    setIsRegeneratingSchemas(true);
    try {
      await project.onRegenerateSchemas?.(project.id);
      toast.success(t("schemas_regenerated_success") || "Schema regeneration completed successfully");
    } catch {
      toast.error(t("schemas_regenerated_failed") || "Failed to regenerate schemas");
    } finally {
      setIsRegeneratingSchemas(false);
    }
  };

  const handlePublicChange = async (isPublic: boolean) => {
    try {
      const res = await fetch(`/api/projects/${project.id}/public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public: isPublic })
      });
      if (!res.ok) throw new Error('Failed to update public state');
      const data = await res.json();
      updateProject(project.id, { isPublic: data.isPublic, idPublic: data.idPublic });
      toast.success(isPublic ? t("project_now_public") || 'The project is now public' : t("project_now_private") || 'The project is now private');
    } catch {
      toast.error(t("public_state_update_failed") || 'Error updating public state');
    }
  };

  const handleRegeneratePublicId = async () => {
    try {
      const res = await fetch(`/api/projects/${project.id}/public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public: true })
      });
      if (!res.ok) throw new Error('Failed to regenerate public link');
      const data = await res.json();
      project.onProjectUpdate?.({ ...project, isPublic: data.isPublic, idPublic: data.idPublic });
      toast.success(t("public_link_regenerated") || 'Public link regenerated');
    } catch {
      toast.error(t("public_link_regenerate_failed") || 'Error regenerating public link');
    }
  };

  return (
    <>
      <Card className="h-full transition-transform duration-200 ease-in-out hover:scale-[1.025] hover:shadow-lg hover:border-primary/60 cursor-pointer">
        <CardHeader className="flex gap-3 items-center justify-between">
          <div className="flex gap-3">
            <CardTitle className="text-lg truncate">{project.title}</CardTitle>
            <Badge className="text-xs" variant={project.isPublic ? "secondary" : "outline"}>
              {project.isPublic ? t("public") : t("private")}
            </Badge>
          </div>
          <ProjectDropdownMenu
            onEdit={handleEdit}
            onShare={handleShare}
            onRevalidate={handleRevalidate}
            onRegenerateSchemas={handleRegenerateSchemas}
            onDelete={handleDelete}
            isRegeneratingSchemas={isRegeneratingSchemas}
            validConnections={project.validConnections || 0}
            project={project}
            onPublicChange={handlePublicChange}
            onRegeneratePublicId={handleRegeneratePublicId}
            dialogOpen={dialogOpen}
            setDialogOpen={setDialogOpen}
          />
        </CardHeader>
        <CardContent className="h-full">
          {project.description ? <p className="truncate mb-6">{project.description}</p> : <p className="text-muted-foreground">{t("no_description")}</p>}
          <div className="text-xs space-y-3">
          <Badge
              // variant="outline"
              className={`flex items-center gap-1.5 px-2 py-1 ${
                // No connections: gray
                project.totalConnections === 0
                  ? "bg-zinc-400"
                  // Green only if ALL connections are valid
                  : (project.hasValidatedConnections === true && (project.validConnections || 0) === project.totalConnections)
                    ? "bg-green-500"
                    // Yellow if some are valid but not all, or if there are connections but no validation info
                    : "bg-yellow-500"
              }`}
            >
              <Database size={16} strokeWidth={3}/>
              <span className="font-medium">
                {project.totalConnections === 0 
                  ? "0" 
                  : `${project.validConnections || 0}/${project.totalConnections}`
                }
              </span>
              {t("connections")}
              {/* Green check only if ALL connections are valid */}
              {project.totalConnections > 0 && project.hasValidatedConnections === true && (project.validConnections || 0) === project.totalConnections && (
                <Check size={16} strokeWidth={3}/>
              )}
              {/* Yellow alert if there are connections but not all are valid */}
              {project.totalConnections > 0 && ((project.hasValidatedConnections === true && (project.validConnections || 0) < project.totalConnections) || 
                project.hasValidatedConnections === false || 
                (project.hasValidatedConnections === undefined && project.totalConnections > 0)) && (
                <TriangleAlert size={16} strokeWidth={3} />
              )}
            </Badge>
            {/* Schema Badge */}
            <Badge
              className={`flex items-center gap-1.5 px-2 py-1 ${
                // No valid connections: gray (no schemas possible)
                (projectData.totalSchemas || 0) === 0
                  ? "bg-zinc-400"
                  // All valid connections have schemas: green
                  : (projectData.validSchemas || 0) === (projectData.totalSchemas || 0)
                    ? "bg-green-500"
                    // Some schemas missing: yellow warning
                    : "bg-yellow-500"
              }`}
            >
              <FileJson size={16} strokeWidth={3}/>
              <span className="font-medium">
                {(projectData.totalSchemas || 0) === 0 
                  ? "0" 
                  : `${projectData.validSchemas || 0}/${projectData.totalSchemas || 0}`
                }
              </span>
              {t("schemas")}
              {/* Green check if all valid connections have schemas */}
              {(projectData.totalSchemas || 0) > 0 && (projectData.validSchemas || 0) === (projectData.totalSchemas || 0) && (
                <Check size={16} strokeWidth={3}/>
              )}
              {/* Alert if some valid connections are missing schemas */}
              {(projectData.totalSchemas || 0) > 0 && (projectData.validSchemas || 0) < (projectData.totalSchemas || 0) && (
                <TriangleAlert size={16} strokeWidth={3} />
              )}
            </Badge>
            {/* Widgets Badge */}
            <Badge
              className="flex items-center gap-1.5 px-2 py-1 bg-blue-500"
            >
              <ChartNoAxesCombined size={16} strokeWidth={3}/>
              <span className="font-medium">
                {projectData.widgetCount || 0}
              </span>
              {t("widgets")}
            </Badge>
          </div>
        </CardContent>
        <CardFooter>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <Calendar size={14}/> 
              <span>{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "Unknown"}</span>
            </div>
          </div>
          {(project.validConnections || 0) > 0 ? (
            <Button variant="outline" className="ml-auto" asChild>
              <Link href={`/projects/${project.id}/dashboard`}>
                {t("open_dashboard") || "Open Dashboard"}
              </Link>
            </Button>
          ) : (
            <Button 
              variant="outline" 
              className="ml-auto opacity-50 cursor-not-allowed" 
              disabled
              onClick={(e) => {
                e.preventDefault();
                toast.error(t("project_needs_valid_connection") || "Project needs at least one valid database connection to open");
              }}
            >
              {t("open") || "Open"}
            </Button>
          )}
        </CardFooter>
      </Card>

      {/* Confirmation dialog for deletion */}
      <DeleteProjectDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        projectTitle={project.title}
        isDeleting={isDeleting}
      />
    </>
  );
}
