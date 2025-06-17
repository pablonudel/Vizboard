// src/hooks/useProjects.ts
import useSWR from "swr";

// Tipos para los proyectos con conexiones
interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  isValid?: boolean | null;
  validationError?: string | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectWithConnections {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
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

export function useProjects(userId: string) {
  const { data, error, mutate } = useSWR<ApiProjectsResponse>(
    userId ? `/api/userprojects?userId=${userId}` : null,
    fetcher,
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 0, // No auto-refresh, only manual
    }
  );
  
  return {
    projects: data?.projects || [],
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
}