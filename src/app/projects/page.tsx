"use client"

import { deleteProject } from "@/app/actions/project/deleteProject";
import { revalidateProjectConnections } from "@/app/actions/project/revalidateConnections";
import { Navbar } from "@/components/navbar";
import { ProjectForm, ProjectList } from "@/components/projects";
import { useProjects } from "@/hooks/projects";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

// Tipos para los proyectos con conexiones
interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectWithConnections {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: DbConnection[];
  totalConnections: number;
  validConnections?: number;
  hasValidatedConnections?: boolean; 
  lastValidationDate?: Date;
}

// Tipo para la visualización de proyectos
interface ProjectListItem {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  databases: string[];
  totalConnections: number;
  validConnections?: number;
}

export default function ProjectsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Always call the hook, but with empty string if no user
  const { projects: userProjects, isLoading, mutate } = useProjects(session?.user?.id || "");

  // Handle authentication redirect
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);
  
  // Show loading state
  if (status === "loading" || isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center grow">
          <div className="text-center">
            {status === "loading" ? "Loading..." : "Loading your projects..."}
          </div>
        </div>
      </div>
    );
  }

  // Don't render anything if not authenticated (will redirect)
  if (status === "unauthenticated") {
    return null;
  }

  // Map projects to incluir solo los campos necesarios para la visualización
  const projectsList: ProjectListItem[] = userProjects?.map((project: ProjectWithConnections) => ({
    id: project.id,
    userId: project.userId,
    title: project.title,
    description: project.description,
    isPublic: project.isPublic,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    databases: project.dbconnections?.map((conn: DbConnection) => conn.title) || [],
    totalConnections: project.totalConnections || project.dbconnections?.length || 0,
    validConnections: project.validConnections,
    hasValidatedConnections: project.hasValidatedConnections,
    lastValidationDate: project.lastValidationDate,
  })) ?? [];

  const handleProjectDelete = async (projectId: string) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const result = await deleteProject(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message || "Project deleted successfully");
        mutate(); // Refrescar la lista
      } else {
        toast.error(result.error || "Failed to delete project");
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Failed to delete project");
    }
  };

  const handleProjectShare = (project: ProjectListItem) => {
    // TODO: Implementar compartir proyecto
    toast.success(`Share project: ${project.title}`);
  };

  const handleProjectRevalidate = async (projectId: string) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const result = await revalidateProjectConnections(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message || "Project connections revalidated");
        mutate(); // Refrescar la lista para actualizar timestamps
      } else {
        toast.error(result.error || "Failed to revalidate connections");
      }
    } catch (error) {
      console.error("Error revalidating project:", error);
      toast.error("Failed to revalidate connections");
    }
  };

  if (!userProjects || userProjects.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center grow">
          <div className="sm:max-w-[500px] mx-6">
            <h1 className="text-center mb-3 text-2xl">Ready to see your data come to life?<br /> Create your first project now!</h1>
            <div className="p-6 border rounded-md">
              <ProjectForm onSuccess={() => mutate()} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <ProjectList 
        projects={projectsList} 
        onProjectCreated={() => mutate()} 
        onProjectDeleted={handleProjectDelete}
        onProjectShared={handleProjectShare}
        onProjectRevalidated={handleProjectRevalidate}
      />
    </div>
  );
}