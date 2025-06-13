import { REVALIDATE_SECONDS } from "@/lib/revalidate";
import { useCallback } from 'react';
import useSWR from 'swr';

interface UseTableDataOptions {
  projectId?: string;
  tableName?: string;
  resetKey?: string; // Add this to force resets when project changes
}

interface TableDataResult<T = unknown> {
  data: T[] | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// Fetcher function for SWR
const fetcher = async (key: [string, { projectId: string; tableName: string }, string?]) => {
  const [url, params] = key;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch table data');
  }

  const json = await res.json();
  const tableData = json.data?.data || json.data || [];
  return Array.isArray(tableData) ? tableData : [];
};

export function useTableData<T = unknown>({ projectId, tableName, resetKey }: UseTableDataOptions): TableDataResult<T> {
  // Create a unique key that includes all parameters to force cache invalidation
  const swrKey = projectId && tableName 
    ? [`/api/tabledata`, { projectId, tableName }, resetKey] 
    : null;
  const { data, error, isLoading, mutate } = useSWR(
    swrKey as [string, { projectId: string; tableName: string }, string?] | null,
    fetcher,
    {
      revalidateOnFocus: false, // Don't refetch when window gains focus
      revalidateOnReconnect: true, // Refetch when reconnecting
      dedupingInterval: 2000, // Dedupe requests within 2 seconds
      errorRetryCount: 2, // Retry failed requests twice
      shouldRetryOnError: (error) => {
        // Don't retry on 4xx errors (client errors)
        return error.status >= 500;
      },
      refreshInterval: REVALIDATE_SECONDS * 1000, // Sincronizado con la revalidación global
    }
  );

  const refetch = useCallback(() => {
    mutate();
  }, [mutate]);

  return {
    data: data || null,
    loading: isLoading,
    error: error?.message || null,
    refetch,
  };
}