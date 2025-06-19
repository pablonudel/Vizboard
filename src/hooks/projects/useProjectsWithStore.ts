import { ProjectWithConnections } from "@/lib/projects/types";
import { useProjectsStore } from "@/store/projects/projectsStore";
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
      const mappedProjects = data.projects.map((project: APIProjectResponse) => {
        const dbconnections = project.dbconnections || [];
        const totalConnections = dbconnections.length;
        const validConnections = dbconnections.filter((conn) => conn.isValid === true).length;
        const hasValidatedConnections = dbconnections.length > 0 && dbconnections.every((conn) => conn.isValid !== null && conn.isValid !== undefined);
        return {
          ...project,
          databases: dbconnections.map(conn => conn.title) || [],
          totalConnections,
          validConnections,
          hasValidatedConnections,
          // Schema-related fields - now coming from API with real data
          totalSchemas: project.totalSchemas || 0,
          validSchemas: project.validSchemas || 0,
          hasIntrospectedSchemas: project.hasIntrospectedSchemas || false,
          lastSchemaIntrospectionAt: project.lastSchemaIntrospectionAt || undefined,
          // Widget-related fields - now coming from API
          widgetCount: project.widgetCount || 0,
        };
      });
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
