/**
 * Dashboard Data Hook - Phase 1: Hybrid Support
 * 
 * This hook provides a unified interface for dashboard data that works with both
 * V1 (legacy) and V2 (multi-connection) formats. It automatically detects the
 * format and provides a consistent interface to components.
 */

import {
  Connection,
  DashboardApiResponse,
  isProjectDataV1,
  isProjectDataV2,
  MIGRATION_FEATURE_FLAGS,
  ProjectData,
  ProjectDataV1,
  Schema
} from '@/types/dashboard/shared';
import { JsonValue } from '@prisma/client/runtime/library';
import { useCallback } from 'react';
import useSWR from 'swr';

// Fetcher for the centralized dashboard API
const fetchDashboardData = async (projectId: string): Promise<DashboardApiResponse> => {
  const response = await fetch(`/api/projects/${projectId}/dashboard`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      // Request V2 format if available
      'X-Dashboard-Version': 'v2'
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Failed to fetch dashboard data: ${response.status}`);
  }

  return response.json();
};

export interface UseDashboardDataOptions {
  projectId: string;
  // Feature flags for gradual rollout
  enableV2Features?: boolean;
  refreshInterval?: number;
}

export interface UseDashboardDataResult {
  // Unified project data (always available)
  project: ProjectData | null;
  
  // V1 compatibility data
  projectV1: ProjectDataV1 | null;
  
  // V2 enhanced data (may be null in V1 mode)
  projectV2: ProjectData | null;
  connections: Connection[];
  schemas: { [connectionId: string]: Schema };
  
  // Loading and error states
  loading: boolean;
  error: string | null;
  
  // Actions
  refetch: () => void;
  
  // Utility functions
  isV2Mode: boolean;
  hasMultipleConnections: boolean;
  
  // V2 Status indicators (NEW in Phase 3)
  v2FeaturesEnabled: boolean;
  apiVersion: 'v1' | 'v2';
}

/**
 * Main hook for dashboard data
 * 
 * This hook automatically detects whether the project supports V1 or V2 format
 * and provides appropriate data structures for both scenarios.
 */
function useDashboardData({ 
  projectId, 
  enableV2Features = false,
  refreshInterval = 120000 // 2 minutes
}: UseDashboardDataOptions): UseDashboardDataResult {
  
  const { data, error, isLoading, mutate } = useSWR(
    projectId ? [`/api/projects/${projectId}/dashboard`, projectId] : null,
    () => fetchDashboardData(projectId),
    {
      refreshInterval,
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
    console.log('Dashboard data refetch triggered');
    mutate();
  }, [mutate]);

  // Process the response data
  const processedData = data ? processApiResponse(data, enableV2Features) : null;
  
  // Determine API version used
  const v2FeaturesEnabled = MIGRATION_FEATURE_FLAGS.ENABLE_V2_API && enableV2Features;
  const apiVersion: 'v1' | 'v2' = processedData?.isV2Mode ? 'v2' : 'v1';

  return {
    project: processedData?.project || null,
    projectV1: processedData?.projectV1 || null,  
    projectV2: processedData?.projectV2 || null,
    connections: processedData?.connections || [],
    schemas: processedData?.schemas || {},
    loading: isLoading,
    error: error?.message || null,
    refetch,
    isV2Mode: processedData?.isV2Mode || false,
    hasMultipleConnections: (processedData?.connections?.length || 0) > 1,
    v2FeaturesEnabled,
    apiVersion
  };
}

/**
 * Process API response and normalize data structures
 */
function processApiResponse(
  response: DashboardApiResponse, 
  enableV2Features: boolean
): {
  project: ProjectData | null;
  projectV1: ProjectDataV1;
  projectV2: ProjectData | null;
  connections: Connection[];
  schemas: { [connectionId: string]: Schema };
  isV2Mode: boolean;
} {
  // Check if it's a V2 response (has project as ProjectDataV2)
  if ('project' in response && isProjectDataV2(response.project) && enableV2Features) {
    const project = response.project;
    return {
      project,
      projectV1: downgradeToV1(project), // Create V1 compatibility view
      projectV2: project,
      connections: project.connections || [],
      schemas: project.schemas || {},
      isV2Mode: true
    };
  }
  
  // V1 format response (legacy)
  let projectV1: ProjectDataV1;
  if ('project' in response && isProjectDataV1(response.project)) {
    // Already V1 shape
    projectV1 = response.project;
  } else {
    // Convert to V1 shape (fallback)
    projectV1 = downgradeToV1(response.project as ProjectData);
  }
  return {
    project: null, // V1 mode: no V2 project available
    projectV1,
    projectV2: null,
    connections: [], // No connections in V1 mode
    schemas: {},
    isV2Mode: false
  };
}

/**
 * Convert V2 project data to V1 format for backward compatibility
 */
function downgradeToV1(projectV2: ProjectData): ProjectDataV1 {
  // Use the first connection's schema as the legacy dbSchema
  const firstConnection = projectV2.connections?.[0];
  const firstSchema = firstConnection ? projectV2.schemas?.[firstConnection.id] : null;

  return {
    id: projectV2.id,
    userId: projectV2.userId,
    title: projectV2.title,
    description: projectV2.description,
    dbSchema: (firstSchema as unknown as JsonValue) || null,
    lastIntrospectionAt: projectV2.lastIntrospectionAt,
    updatedAt: projectV2.updatedAt,
    isPublic: projectV2.isPublic,
    widgets: projectV2.widgets
  };
}

/**
 * Compatibility hook that provides the same interface as the original useProjectData
 * but uses the new centralized API under the hood.
 */
function useProjectDataCompat(projectId: string) {
  const { projectV1, loading, error } = useDashboardData({ projectId });
  
  if (loading) {
    throw new Promise(() => {}); // Suspense-compatible loading
  }
  
  if (error) {
    throw new Error(error);
  }
  
  if (!projectV1) {
    throw new Error('Project not found');
  }
  
  return projectV1;
}

/**
 * Hook for widgets data with automatic revalidation
 */
function useProjectWidgetsV2(projectId: string) {
  const { project, loading, error, refetch } = useDashboardData({ projectId });
  
  return {
    widgets: project?.widgets || [],
    isLoading: loading,
    error,
    mutateWidgets: refetch // Revalidate all dashboard data
  };
}

/**
 * Helper hook for connection management
 */
function useProjectConnections(projectId: string) {
  const { connections, schemas, isV2Mode, loading, error } = useDashboardData({ 
    projectId, 
    enableV2Features: true 
  });
  
  return {
    connections,
    schemas,
    hasMultipleConnections: connections.length > 1,
    isV2Mode,
    loading,
    error
  };
}

export {
  // Main hook
  useDashboardData, useProjectConnections,
  // Compatibility hooks
  useProjectDataCompat,
  useProjectWidgetsV2
};

