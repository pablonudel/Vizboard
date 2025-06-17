// src/hooks/useProjectConnections.ts
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useProjectConnections(projectId: string) {
  const { data, error, mutate } = useSWR(
    projectId ? `/api/listconnections?projectId=${projectId}` : null,
    fetcher
  );
  return {
    connections: data?.connections || [],
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
}