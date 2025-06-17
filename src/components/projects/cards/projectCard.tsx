"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ProjectListItem } from "@/types/projects/projects";
import { Calendar, ChartArea, Check, Database, EllipsisVertical, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteProjectDialog } from "../dialogs/deleteProjectDialog";

interface ProjectCardProps extends ProjectListItem {
  onEdit?: (project: ProjectListItem) => void;
  onDelete?: (projectId: string) => void;
  onShare?: (project: ProjectListItem) => void;
  onRevalidate?: (projectId: string) => void;
}

export function ProjectCard(project: ProjectCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
      // Removemos el toast de aquí para evitar duplicación
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    if ((project.validConnections || 0) === 0) {
      toast.error("Cannot share project without valid database connections");
      return;
    }
    project.onShare?.(project);
  };

  const handleRevalidate = () => {
    project.onRevalidate?.(project.id);
    toast.success("Revalidating project connections...");
  };

  return (
    <>
    {/* <Link href={`/projects/${project.id}/dashboard`} scroll={false} className="opacity-100 cursor-pointer"> */}
      <Card className="h-full ">
        <CardHeader className="flex gap-3 items-center justify-between">
          <div className="flex gap-3">
            <CardTitle className="text-lg truncate">{project.title}</CardTitle>
            <Badge className="text-xs" variant={project.isPublic ? "secondary" : "outline"}>
              {project.isPublic ? "Public" : "Private"}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <EllipsisVertical size={18}/>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48" align="end">
            <DropdownMenuItem onClick={handleEdit}>
              Edit Project
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={handleShare}
              disabled={(project.validConnections || 0) === 0}
              className={(project.validConnections || 0) === 0 ? "opacity-50 cursor-not-allowed" : ""}
            >
              Share Project
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleRevalidate}>
              Check DB Connections
            </DropdownMenuItem>
            <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        <CardContent className="h-full">
          {project.description ? <p className="truncate">{project.description}</p> : <p className="text-muted-foreground">No description</p>}
        </CardContent>
        <CardFooter>
          <div className="flex items-center gap-3 text-xs">
            {/* Badge para conexiones con indicador de estado */}
            <Badge 
              variant="outline" 
              className={`flex items-center gap-1.5 px-2 py-1 ${
                // Sin conexiones: gris
                project.totalConnections === 0
                  ? "border-gray-300 text-gray-600"
                  // Verde solo si TODAS las conexiones son válidas
                  : (project.hasValidatedConnections === true && (project.validConnections || 0) === project.totalConnections) 
                    ? "border-green-500 text-green-700" 
                    // Amarillo si hay algunas válidas pero no todas, o si hay conexiones pero no hay info de validación
                    : "border-yellow-500 text-yellow-700"
              }`}
            >
              <Database size={12}/>
              <span className="font-medium">
                {project.totalConnections === 0 
                  ? "No connections" 
                  : `${project.validConnections || 0}/${project.totalConnections}`
                }
              </span>
              {/* Check verde solo si TODAS las conexiones son válidas */}
              {project.totalConnections > 0 && project.hasValidatedConnections === true && (project.validConnections || 0) === project.totalConnections && (
                <Check size={12} className="text-green-600" />
              )}
              {/* Alerta amarilla si hay conexiones pero no todas son válidas */}
              {project.totalConnections > 0 && ((project.hasValidatedConnections === true && (project.validConnections || 0) < project.totalConnections) || 
                project.hasValidatedConnections === false || 
                (project.hasValidatedConnections === undefined && project.totalConnections > 0)) && (
                <TriangleAlert size={12} className="text-yellow-600" />
              )}
            </Badge>
            
            {/* Solo mostrar indicador de widgets si hay conexiones */}
            {project.totalConnections > 0 && (
              <div className="flex items-center gap-1 text-gray-600">
                <ChartArea size={14}/> 
                <span>0</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-gray-600">
              <Calendar size={14}/> 
              <span>{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "Unknown"}</span>
            </div>
          </div>
          {(project.validConnections || 0) > 0 ? (
            <Button variant="outline" className="ml-auto" asChild>
              <Link href={`/projects/${project.id}/dashboard`}>
                Open
              </Link>
            </Button>
          ) : (
            <Button 
              variant="outline" 
              className="ml-auto opacity-50 cursor-not-allowed" 
              disabled
              onClick={(e) => {
                e.preventDefault();
                toast.error("Project needs at least one valid database connection to open");
              }}
            >
              Open
            </Button>
          )}
        </CardFooter>
      </Card>
      {/* </Link> */}
      
      {/* Dialog de confirmación para eliminar */}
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
