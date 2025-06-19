import { useProjectsStore } from "@/store/projects/projectsStore";
import { ProjectWithConnections } from "@/lib/projects/types";
import { useEffect } from "react";
import useSWR from "swr";

// Tipo específico para la respuesta de la API que incluye campos calculados
interface APIProjectResponse extends ProjectWithConnections {
  totalConnections?: number;
  validConnections?: number; 
  hasValidatedConnections?: boolean;
  totalSchemas?: number;
  validSchemas?: number;
  hasIntrospectedSchemas?: boolean;
  lastSchemaIntrospectionAt?: Date;
  widgetCount?: number;
}

interface ApiProjectsResponse {
  projects: APIProjectResponse[];
  error?: string;
}

const fetcher = (url: string): Promise<ApiProjectsResponse> => 
  fetch(url).then(res => res.json());

/**
  * Hybrid hook that uses SWR for fetching and Zustand for state management
  * Keeps data synchronized between both systems
 */
export function useProjectsWithStore(userId: string) {
  const { 
    projects, 
    isLoading: storeLoading, 
    error: storeError,
    lastFetchUserId,
    setProjects, 
    setLoading, 
    setError,
    setLastFetchUserId,
    clearProjects
  } = useProjectsStore();

  // Only fetch if we have userId
  const { data, error: swrError, mutate, isLoading: swrLoading } = useSWR<ApiProjectsResponse>(
    userId ? `/api/userprojects?userId=${userId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 5000, // Avoid duplicate requests for 5 seconds
    }
  );

  // Synchronize SWR with Zustand store
  useEffect(() => {
    if (data?.projects) {
      // Map ProjectWithConnections to StoreProjectItem (adding databases field)
      const mappedProjects = data.projects.map((project: APIProjectResponse) => ({
        ...project,
        databases: project.dbconnections?.map(conn => conn.title) || [],
        // Use existing fields from API response or provide defaults
        totalConnections: project.totalConnections || project.dbconnections?.length || 0,
        validConnections: project.validConnections || 0,
        hasValidatedConnections: project.hasValidatedConnections || false,
        // Schema-related fields - now coming from API with real data
        totalSchemas: project.totalSchemas || 0,
        validSchemas: project.validSchemas || 0,
        hasIntrospectedSchemas: project.hasIntrospectedSchemas || false,
        lastSchemaIntrospectionAt: project.lastSchemaIntrospectionAt || undefined,
        // Widget-related fields - now coming from API
        widgetCount: project.widgetCount || 0,
      }));
      
      setProjects(mappedProjects);
      setLastFetchUserId(userId);
      setError(null);
    }
  }, [data, setProjects, setLastFetchUserId, setError, userId]);

  // Handle SWR errors
  useEffect(() => {
    if (swrError) {
      setError(swrError.message || 'Error fetching projects');
    }
  }, [swrError, setError]);

  // Handle loading state
  useEffect(() => {
    setLoading(swrLoading);
  }, [swrLoading, setLoading]);

  // Clear store if user changes
  useEffect(() => {
    if (userId && lastFetchUserId && userId !== lastFetchUserId) {
      clearProjects();
    }
  }, [userId, lastFetchUserId, clearProjects]);

  // Functions to mutate data
  const refreshProjects = () => mutate();

  return {
    projects,
    isLoading: swrLoading || storeLoading,
    error: swrError || storeError,
    mutate: refreshProjects,
    // Additional store functions
    addProject: useProjectsStore(state => state.addProject),
    updateProject: useProjectsStore(state => state.updateProject),
    removeProject: useProjectsStore(state => state.removeProject),
  };
}
