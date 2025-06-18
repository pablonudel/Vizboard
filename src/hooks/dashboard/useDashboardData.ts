/**
 * Dashboard Data Hook - V2 Pure
 * 
 * Simplified hook for dashboard data that only supports V2 (multi-connection) format.
 * No legacy compatibility, clean and focused on the new architecture.
 */

import {
    Connection,
    ProjectData,
    Schema
} from '@/types/dashboard/shared';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

// Fetcher for the centralized dashboard API
const fetchDashboardData = async (projectId: string, userId?: string): Promise<{ project: ProjectData }> => {
  console.log('fetchDashboardData called for projectId:', projectId, 'userId:', userId);
  
  const url = new URL(`/api/projects/${projectId}/dashboard`, window.location.origin);
  if (userId) {
    url.searchParams.set('userId', userId);
  }
  
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Dashboard-Version': 'v2'
    },
  });

  console.log('Dashboard API response status:', response.status);
  console.log('Dashboard API response headers:', Object.fromEntries(response.headers.entries()));

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Dashboard API error response:', errorText);
    
    let errorObj;
    try {
      errorObj = JSON.parse(errorText);
    } catch {
      errorObj = { error: errorText };
    }
    
    throw new Error(errorObj.error || `Failed to fetch dashboard data: ${response.status}`);
  }

  // Try to get the response text first to debug JSON issues
  const responseText = await response.text();
  console.log('Dashboard API response text:', responseText);
  
  try {
    const jsonData = JSON.parse(responseText);
    console.log('Parsed dashboard data:', jsonData);
    return jsonData;
  } catch (parseError) {
    console.error('JSON parse error:', parseError);
    console.error('Response text that failed to parse:', responseText);
    throw new Error(`Invalid JSON response from dashboard API: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
  }
};

export interface UseDashboardDataOptions {
  projectId: string;
  userId?: string;
  refreshInterval?: number;
}

export interface UseDashboardDataResult {
  // Project data
  project: ProjectData | null;
  connections: Connection[];
  schemas: { [connectionId: string]: Schema };
  
  // Loading and error states
  loading: boolean;
  error: string | null;
  
  // Actions
  refetch: () => void;
  
  // Utility functions
  hasMultipleConnections: boolean;
  getConnectionById: (id: string) => Connection | undefined;
  getSchemaForConnection: (connectionId: string) => Schema | undefined;
  getValidConnections: () => Connection[];
}

/**
 * Main hook for dashboard data - V2 Only
 */
export function useDashboardData({ 
  projectId, 
  userId,
  refreshInterval = 120000 // 2 minutes
}: UseDashboardDataOptions): UseDashboardDataResult {
  
  const { data, error, isLoading, mutate } = useSWR(
    projectId ? [`/api/projects/${projectId}/dashboard`, projectId, userId] : null,
    () => fetchDashboardData(projectId, userId),
    {
      refreshInterval: refreshInterval || 0,
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 2000,
      errorRetryCount: 2,
      shouldRetryOnError: (error) => {
        // Don't retry on 404 or 403 errors
        return !error.message.includes('404') && !error.message.includes('403');
      }
    }
  );

  const refetch = useCallback(() => {
    mutate();
  }, [mutate]);

  const project = data?.project || null;
  const connections = useMemo(() => project?.connections || [], [project?.connections]);
  const schemas = useMemo(() => project?.schemas || {}, [project?.schemas]);

  // Log the final processed data for debugging
  console.log('useDashboardData final data:', {
    projectId,
    hasProject: !!project,
    connectionsCount: connections.length,
    schemasCount: Object.keys(schemas).length,
    connections: connections.map(c => ({ id: c.id, name: c.name, status: c.status, hasSchema: c.hasSchema })),
    schemaKeys: Object.keys(schemas),
    isLoading,
    error: error?.message
  });

  // Utility functions
  const getConnectionById = useCallback((id: string) => {
    return connections.find((conn: Connection) => conn.id === id);
  }, [connections]);

  const getSchemaForConnection = useCallback((connectionId: string) => {
    return schemas[connectionId];
  }, [schemas]);

  const getValidConnections = useCallback(() => {
    return connections.filter((conn: Connection) => 
      conn.status === 'active' && 
      conn.hasSchema &&
      schemas[conn.id] && 
      Object.keys(schemas[conn.id]).length > 0
    );
  }, [connections, schemas]);

  return {
    project,
    connections,
    schemas,
    loading: isLoading,
    error: error?.message || null,
    refetch,
    hasMultipleConnections: connections.length > 1,
    getConnectionById,
    getSchemaForConnection,
    getValidConnections
  };
}

/**
 * Hook for widgets data
 */
export function useProjectWidgets(projectId: string, userId?: string) {
  const { project, loading, error, refetch } = useDashboardData({ projectId, userId });
  
  return {
    widgets: project?.widgets || [],
    isLoading: loading,
    error,
    mutateWidgets: refetch
  };
}

/**
 * Hook for connection management
 */
export function useProjectConnections(projectId: string, userId?: string) {
  const { connections, schemas, loading, error, getValidConnections } = useDashboardData({ 
    projectId,
    userId
  });
  
  return {
    connections,
    schemas,
    validConnections: getValidConnections(),
    hasMultipleConnections: connections.length > 1,
    loading,
    error
  };
}
