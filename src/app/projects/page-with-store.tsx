// Alternative example of projects/page.tsx using the hybrid hook
"use client"

import { deleteProject, regenerateProjectSchemas, revalidateProjectConnections } from "@/app/actions/project";
import { Navbar } from "@/components/navbar";
import { ProjectForm, ProjectList } from "@/components/projects";
import { useProjectsWithStore } from "@/hooks/projects";
import { ProjectListItem } from "@/lib/projects/types";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function ProjectsPageWithStore() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Use the hybrid hook that combines SWR + Zustand
  const {
    projects: userProjects,
    isLoading,
    mutate
  } = useProjectsWithStore(session?.user?.id || "");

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

  // Map projects for visualization
  const projectsList: ProjectListItem[] = userProjects?.map(project => ({
    ...project,
    // Ensure all required fields are present
    validConnections: project.validConnections || 0,
    hasValidatedConnections: project.hasValidatedConnections || false,
  })) ?? [];

  // Function to handle revalidating a project's connections
  const handleProjectRevalidated = async (projectId: string) => {
    if (!session?.user?.id) return;
    
    try {
      const result = await revalidateProjectConnections(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message);
        // Refresh the entire list to get updated validation status
        mutate();
      } else {
        toast.error(result.error || "Failed to revalidate connections");
      }
    } catch (error) {
      toast.error("Failed to revalidate connections");
      console.error("Revalidate connections error:", error);
    }
  };

  // Function for optimistic updates when creating a project
  const handleProjectCreated = () => {
    // Refresh from the server
    mutate();
  };

  // Function to handle project deletion
  const handleProjectDeleted = async (projectId: string) => {
    if (!session?.user?.id) return;
    
    try {
      const result = await deleteProject(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message);
        // Refresh the project list
        mutate();
      } else {
        toast.error(result.error || "Failed to delete project");
      }
    } catch (error) {
      toast.error("Failed to delete project");
      console.error("Delete project error:", error);
    }
  };

  // Function to handle schema regeneration
  const handleProjectSchemasRegenerate = async (projectId: string) => {
    try {
      const result = await regenerateProjectSchemas(projectId, session?.user?.id || "");
      if (result.success && result.data) {
        toast.success(`Schema regeneration completed: ${result.data.successfulRegeneration}/${result.data.totalConnections} schemas regenerated`);
        // Refresh projects
        if (session?.user?.id) {
          mutate();
        }
      } else {
        toast.error(result.error || "Schema regeneration failed");
      }
    } catch (error) {
      console.error("Error regenerating schemas:", error);
      toast.error("Failed to regenerate schemas");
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
              <ProjectForm onSuccess={handleProjectCreated} />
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
        onProjectCreated={handleProjectCreated}
        onProjectDeleted={handleProjectDeleted}
        onProjectRevalidated={handleProjectRevalidated}
        onProjectSchemasRegenerated={handleProjectSchemasRegenerate}
      />
    </div>
  );
}
