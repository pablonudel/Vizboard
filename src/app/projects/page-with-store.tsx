// Alternative example of projects/page.tsx using the hybrid hook
"use client"

import { deleteProject, revalidateProjectConnections } from "@/app/actions/project";
import { Navbar } from "@/components/navbar";
import { ProjectForm, ProjectList } from "@/components/projects";
import { useProjectsWithStore } from "@/hooks/projects";
import { ProjectListItem } from "@/types/projects";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ProjectsPageWithStore() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State to manage which projects have validated connections
  const [projectValidationStatus, setProjectValidationStatus] = useState<Record<string, {
    hasValidatedConnections: boolean;
    lastValidationDate?: Date;
  }>>({});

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
  const projectsList: ProjectListItem[] = userProjects?.map(project => {
    const validationStatus = projectValidationStatus[project.id];
    return {
      id: project.id,
      userId: project.userId,
      title: project.title,
      description: project.description,
      isPublic: project.isPublic,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      databases: project.dbconnections?.map(conn => conn.title) || [],
      totalConnections: project.dbconnections?.length || 0,
      hasValidatedConnections: validationStatus?.hasValidatedConnections,
      lastValidationDate: validationStatus?.lastValidationDate,
    };
  }) ?? [];

  // Function to handle revalidating a project's connections
  const handleProjectRevalidated = async (projectId: string) => {
    if (!session?.user?.id) return;
    
    try {
      const result = await revalidateProjectConnections(projectId, session.user.id);
      
      if (result.success) {
        // Update validation state
        const hasValidConnections = result.results?.some(r => r.status === "success") || false;
        setProjectValidationStatus(prev => ({
          ...prev,
          [projectId]: {
            hasValidatedConnections: hasValidConnections,
            lastValidationDate: new Date()
          }
        }));
        
        toast.success(result.message);
        // Optional: refresh the entire list
        // mutate();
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
    // Clear validation state to re-evaluate
    setProjectValidationStatus({});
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
      />
    </div>
  );
}
