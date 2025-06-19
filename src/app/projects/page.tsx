"use client"

import { deleteProject, regenerateProjectSchemas, revalidateProjectConnections } from "@/app/actions/project";
import { Navbar } from "@/components/navbar";
import { ProjectForm, ProjectList } from "@/components/projects";
import { useProjects } from "@/hooks/projects";
import { ProjectListItem } from "@/lib/projects/types";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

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

  // Projects data is already in the correct format from the hook
  const projectsList: ProjectListItem[] = userProjects || [];

  const handleProjectDelete = async (projectId: string) => {
    if (!session?.user?.id) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const result = await deleteProject(projectId, session.user.id);
      
      if (result.success) {
        toast.success(result.message || "Project deleted successfully");
        mutate(); // Refresh the list
      } else {
        toast.error(result.error || "Failed to delete project");
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Failed to delete project");
    }
  };

  const handleProjectShare = (project: ProjectListItem) => {
    // TODO: Implement project sharing
    toast.success(`Share project: ${project.title}`);
  };

  const handleProjectRevalidate = async (projectId: string) => {
    try {
      const result = await revalidateProjectConnections(projectId, session?.user?.id || "");
      if (result.success && 'results' in result && result.results) {
        const successful = result.results.filter(r => r.status === 'success').length;
        const total = result.results.length;
        toast.success(`Revalidation completed: ${successful}/${total} connections validated`);
        mutate(); // Refresh the projects list
      } else {
        toast.error(result.error || "Revalidation failed");
      }
    } catch (error) {
      console.error("Error revalidating project:", error);
      toast.error("Failed to revalidate project connections");
    }
  };

  const handleProjectSchemasRegenerate = async (projectId: string) => {
    try {
      const result = await regenerateProjectSchemas(projectId, session?.user?.id || "");
      if (result.success && result.data) {
        toast.success(`Schema regeneration completed: ${result.data.successfulRegeneration}/${result.data.totalConnections} schemas regenerated`);
        mutate(); // Refresh the projects list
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
        onProjectSchemasRegenerated={handleProjectSchemasRegenerate}
      />
    </div>
  );
}