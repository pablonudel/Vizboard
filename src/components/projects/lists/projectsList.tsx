"use client"

import { getProjectWithConnections } from "@/app/actions/project";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ProjectListItem } from "@/lib/projects/types";
import { Search } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { ProjectCard } from "../cards/projectCard";
import { ProjectForm } from "../forms/projectForm";

interface ProjectListProps {
  projects: ProjectListItem[];
  onProjectCreated?: () => void;
  onProjectDeleted?: (projectId: string) => void;
  onProjectShared?: (project: ProjectListItem) => void;
  onProjectRevalidated?: (projectId: string) => void;
  onProjectSchemasRegenerated?: (projectId: string) => void;
}

export function ProjectList({ 
  projects, 
  onProjectCreated, 
  onProjectDeleted, 
  onProjectShared, 
  onProjectRevalidated,
  onProjectSchemasRegenerated
}: ProjectListProps) {
  // Estado local para los proyectos, inicializado desde props
  const [localProjects, setLocalProjects] = useState<ProjectListItem[]>(() => projects.map(p => ({ ...p })));
  // Mantener sincronizado si cambian las props (por ejemplo, tras fetch externo)
  useEffect(() => {
    setLocalProjects(projects.map(p => ({ ...p })));
  }, [projects]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectListItem | null>(null);
  const [editingProjectData, setEditingProjectData] = useState<{
    id: string;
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
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleProjectCreated = () => {
    setIsCreateDialogOpen(false);
    onProjectCreated?.();
  };

  const handleProjectEdited = () => {
    setIsEditDialogOpen(false);
    setEditingProject(null);
    setEditingProjectData(null);
    // Trigger refresh to get updated project data
    onProjectCreated?.(); // This will refresh the projects list
  };

  const handleEditProject = async (project: ProjectListItem & { userId?: string }) => {
    setEditingProject(project);
    try {
      // getProjectWithConnections requiere projectId y userId
      const result = await getProjectWithConnections(project.id, project.userId || "");
      if (result.success && result.data) {
        setEditingProjectData(result.data);
        setIsEditDialogOpen(true);
      } else {
        toast.error("error" in result ? result.error : "Failed to load project data");
      }
    } catch (error) {
      toast.error("Failed to load project data");
      console.error("Error loading project data:", error);
    }
  };

  // Filter projects based on search term
  const filteredProjects = useMemo(() => localProjects.filter(project => {
    if (!project) return false;
    
    const searchLower = searchTerm.toLowerCase();
    const titleMatch = project.title?.toLowerCase().includes(searchLower) || false;
    const descriptionMatch = project.description?.toLowerCase().includes(searchLower) || false;
    // Buscar en conexiones por título
    const dbMatch = Array.isArray(project.dbconnections)
      ? project.dbconnections.some(conn =>
          conn.title?.toLowerCase().includes(searchLower)
        )
      : false;
    
    return titleMatch || descriptionMatch || dbMatch;
  }), [localProjects, searchTerm]);

  // Handler para actualizar un proyecto de forma inmutable
  const handleProjectUpdate = (updated: ProjectListItem) => {
    setLocalProjects(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  };

  return (
    <div className="mx-6">
      <h1 className="text-7xl font-thin mb-6">Projects</h1>
      <div className="flex justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/4 transform -translate-y-1/4" size={16}/>
          <Input
            type="text"
            placeholder="Search projects..."
            className="mb-6 w-full md:w-1/2 lg:w-1/4 2xl:w-1/6 pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          Create new project
        </Button>
      </div>
      
      {/* Grid de proyectos o mensaje de "no encontrado" */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
          {filteredProjects.map(project => (
            <ProjectCard 
              key={project.id} 
              {...project} 
              onEdit={handleEditProject}
              onDelete={onProjectDeleted}
              onShare={onProjectShared}
              onRevalidate={onProjectRevalidated}
              onRegenerateSchemas={onProjectSchemasRegenerated}
              // Nuevo: notificar cambios de estado público/privado
              onProjectUpdate={handleProjectUpdate}
            />
          ))}
        </div>
      ) : searchTerm ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-muted-foreground mb-4">
            No projects match your search for <strong>&ldquo;{searchTerm}&rdquo;</strong>
          </p>
          <Button variant="outline" onClick={() => setSearchTerm("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
          <p className="text-muted-foreground mb-4">
            Get started by creating your first project
          </p>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            Create new project
          </Button>
        </div>
      )}

      {/* Dialog to create a new project */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>  
          </DialogHeader>
          <ProjectForm onSuccess={handleProjectCreated} />
        </DialogContent>
      </Dialog>

      {/* Dialog to edit project */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Project: {editingProject?.title}</DialogTitle>  
          </DialogHeader>
          {editingProjectData && (
            <ProjectForm 
              onSuccess={handleProjectEdited} 
              initialData={editingProjectData} 
              mode="edit" 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}