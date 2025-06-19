import { ProjectListItem } from "@/lib/projects/types";
import useSWR from "swr";

interface ApiProjectsResponse {
  projects: ProjectListItem[];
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