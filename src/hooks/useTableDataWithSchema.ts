import { REVALIDATE_SECONDS } from "@/lib/revalidate";
import { TableDataWithSchemaResult, UseTableDataWithSchemaOptions } from "@/types/tables";
import { useCallback } from 'react';
import useSWR from 'swr';

// Fetcher que obtiene datos y esquema usando tus APIs existentes
const fetcher = async ({ projectId, tableName, connectionId }: { projectId: string; tableName: string; connectionId?: string }) => {
  console.log('Fetcher called with:', { projectId, tableName, connectionId });
  
  // Check if we should use V2 API (when connectionId is provided)
  const useV2Api = connectionId && connectionId !== 'default';
  
  if (useV2Api) {
    // Use V2 API that supports multiple connections
    const dashboardRes = await fetch(`/api/projects/${projectId}/dashboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: 'getTableData',
        tableName,
        connectionId 
      }),
    });

    if (!dashboardRes.ok) {
      const dashboardErr = await dashboardRes.json().catch(() => ({}));
      throw new Error(dashboardErr.error || 'Failed to fetch data via V2 API');
    }

    const dashboardJson = await dashboardRes.json();
    
    return {
      data: Array.isArray(dashboardJson.data) ? dashboardJson.data : [],
      tableSchema: dashboardJson.tableSchema || null,
      fullSchema: dashboardJson.fullSchema || null,
      lastIntrospectionAt: dashboardJson.lastIntrospectionAt,
      isStale: dashboardJson.isStale || false
    };
  } else {
    // Use legacy V1 API
    console.log('Using legacy V1 API for tabledata');
    
    // For legacy, we need to find the primary connection ID from the project
    // First get the project connections
    const connectionsRes = await fetch(`/api/listconnections?projectId=${projectId}`);
    if (!connectionsRes.ok) {
      throw new Error('Failed to fetch project connections');
    }
    const connectionsData = await connectionsRes.json();
    const primaryConnection = connectionsData.connections?.[0]; // Use first available connection
    
    if (!primaryConnection) {
      throw new Error('No database connections found for this project');
    }

    // Fetch datos using GET with query parameters
    const dataRes = await fetch(`/api/tabledata?connectionId=${primaryConnection.id}&tableName=${encodeURIComponent(tableName)}`);

    // Fetch esquema using GET with query parameters
    const schemaRes = await fetch(`/api/getschema?connectionId=${primaryConnection.id}`);

    if (!dataRes.ok || !schemaRes.ok) {
      const dataErr = await dataRes.json().catch(() => ({}));
      const schemaErr = await schemaRes.json().catch(() => ({}));
      throw new Error(dataErr.error || schemaErr.error || 'Failed to fetch data');
    }

    const [dataJson, schemaJson] = await Promise.all([
      dataRes.json(),
      schemaRes.json()
    ]);

    const tableData = dataJson.data?.data || dataJson.data || [];
    const fullSchema = schemaJson.schema;
    const tableSchema = fullSchema?.[tableName] || null;
    const lastIntrospectionAt = schemaJson.lastIntrospectionAt;
    const isStale = schemaJson.isStale;

    console.log('Fetcher result:', { 
      dataLength: tableData?.length, 
      hasSchema: !!tableSchema,
      tableName 
    });

    return {
      data: Array.isArray(tableData) ? tableData : [],
      tableSchema,
      fullSchema,
      lastIntrospectionAt,
      isStale
    };
  }
};

// Helper: genera una key y arg para SWR
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function getSWRKeyAndArg({ projectId, tableName, resetKey }: { projectId?: string; tableName?: string; resetKey?: string }) {
  if (!projectId || !tableName) return null;
  return [
    '/api/tabledata-with-schema',
    { projectId, tableName, resetKey }
  ];
}

export function useTableDataWithSchema<T = unknown>({ 
  projectId, 
  tableName, 
  resetKey,
  connectionId 
}: UseTableDataWithSchemaOptions): TableDataWithSchemaResult<T> {
  const swrKey = projectId && tableName 
    ? [{ projectId, tableName, resetKey, connectionId }] 
    : null;
  const { data, error, isLoading, mutate } = useSWR(
    swrKey,
    (key) => fetcher(key[0]),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 2000,
      errorRetryCount: 2,
      shouldRetryOnError: (error) => error.status >= 500,
      refreshInterval: REVALIDATE_SECONDS * 1000, // Sincronizado con la revalidación global
    }
  );

  const refetch = useCallback(() => {
    console.log('Manual refetch called');
    mutate();
  }, [mutate]);

  return {
    data: data?.data || null,
    tableSchema: data?.tableSchema || null,
    loading: isLoading,
    error: error?.message || null,
    refetch,
    lastIntrospectionAt: data?.lastIntrospectionAt,
    isStale: data?.isStale,
  };
}

// // Ejemplo de cómo usar el hook en un componente
// const MyComponent = ({ projectId, selectedTable }) => {
//   const shouldFetch = !!projectId && !!selectedTable;

//   const { data, tableSchema, loading, error } = useTableDataWithSchema({
//     projectId: shouldFetch ? projectId : undefined,
//     tableName: shouldFetch ? selectedTable : undefined,
//     resetKey: `${projectId}-${selectedTable}`,
//   });

//   // ... resto del componente
// };