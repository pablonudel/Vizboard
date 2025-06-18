"use client"

import { getProjectWithConnections } from "@/app/actions/project";
import { ProjectListItem } from "@/types/projects";
import { Search } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { ProjectCard } from "./cards/projectCard";
import { ProjectForm } from "./forms/projectForm";

interface ProjectListProps {
  projects: ProjectListItem[];
  onProjectCreated?: () => void;
  onProjectDeleted?: (projectId: string) => void;
  onProjectShared?: (project: ProjectListItem) => void;
  onProjectRevalidated?: (projectId: string) => void;
}

export function ProjectList({ 
  projects, 
  onProjectCreated, 
  onProjectDeleted, 
  onProjectShared, 
  onProjectRevalidated 
}: ProjectListProps) {
  const { data: session } = useSession();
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

  const handleEditProject = async (project: ProjectListItem) => {
    if (!session?.user?.id) {
      toast.error("You must be logged in to edit projects");
      return;
    }

    setEditingProject(project);
    
    try {
      const result = await getProjectWithConnections(project.id, session.user.id);
      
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

  // Filtrar proyectos basado en el término de búsqueda
  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.databases.some(db => db.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6 gap-3 mb-6">
        {filteredProjects.map(project => (
          <ProjectCard 
            key={project.id} 
            {...project} 
            onEdit={handleEditProject}
            onDelete={onProjectDeleted}
            onShare={onProjectShared}
            onRevalidate={onProjectRevalidated}
          />
        ))}
        {filteredProjects.length === 0 && searchTerm && (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            No projects found matching &ldquo;{searchTerm}&rdquo;
          </div>
        )}
      </div>

      {/* Dialog para crear nuevo proyecto */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>  
          </DialogHeader>
          <ProjectForm onSuccess={handleProjectCreated} />
        </DialogContent>
      </Dialog>

      {/* Dialog para editar proyecto */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby={undefined}>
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