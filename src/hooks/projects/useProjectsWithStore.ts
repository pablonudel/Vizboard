import { useProjectsStore } from "@/store/projects/projectsStore";
import { useEffect } from "react";
import useSWR from "swr";

// Este tipo se mantiene aquí temporalmente hasta que se limpie el store
interface ProjectWithConnections {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  hasValidConnections?: boolean | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: {
    id: string;
    title: string;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
  }[];
  totalConnections: number;
  validConnections?: number;
  hasValidatedConnections?: boolean;
  lastValidationDate?: Date;
}

interface ApiProjectsResponse {
  projects: ProjectWithConnections[];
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
      setProjects(data.projects);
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
