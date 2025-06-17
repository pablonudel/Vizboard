// src/hooks/useProjectsWithStore.ts
import { useProjectsStore } from "@/store/projects/projectsStore";
import { useEffect } from "react";
import useSWR from "swr";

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
  hasValidConnections?: boolean | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: DbConnection[];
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
 * Hook híbrido que usa SWR para fetching y Zustand para state management
 * Mantiene los datos sincronizados entre ambos sistemas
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

  // Solo hacer fetch si tenemos userId
  const { data, error: swrError, mutate, isLoading: swrLoading } = useSWR<ApiProjectsResponse>(
    userId ? `/api/userprojects?userId=${userId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 5000, // Evitar requests duplicados por 5 segundos
    }
  );

  // Sincronizar SWR con Zustand store
  useEffect(() => {
    if (data?.projects) {
      setProjects(data.projects);
      setLastFetchUserId(userId);
      setError(null);
    }
  }, [data, setProjects, setLastFetchUserId, setError, userId]);

  // Manejar errores de SWR
  useEffect(() => {
    if (swrError) {
      setError(swrError.message || 'Error fetching projects');
    }
  }, [swrError, setError]);

  // Manejar estado de loading
  useEffect(() => {
    setLoading(swrLoading);
  }, [swrLoading, setLoading]);

  // Limpiar store si el usuario cambió
  useEffect(() => {
    if (userId && lastFetchUserId && userId !== lastFetchUserId) {
      clearProjects();
    }
  }, [userId, lastFetchUserId, clearProjects]);

  // Funciones para mutar datos
  const refreshProjects = () => mutate();

  return {
    projects,
    isLoading: swrLoading || storeLoading,
    error: swrError || storeError,
    mutate: refreshProjects,
    // Funciones adicionales del store
    addProject: useProjectsStore(state => state.addProject),
    updateProject: useProjectsStore(state => state.updateProject),
    removeProject: useProjectsStore(state => state.removeProject),
  };
}
