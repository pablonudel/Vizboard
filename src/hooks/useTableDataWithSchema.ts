import { REVALIDATE_SECONDS } from "@/lib/revalidate";
import { TableDataWithSchemaResult, UseTableDataWithSchemaOptions } from "@/types/tables";
import { useCallback } from 'react';
import useSWR from 'swr';

// Fetcher que obtiene datos y esquema usando la API simple
const fetcher = async ({ projectId, tableName, connectionId }: { projectId: string; tableName: string; connectionId?: string }) => {
  console.log('Fetcher called with:', { projectId, tableName, connectionId });
  
  // Try with connectionId first, fallback to projectId if connection not found
  if (connectionId) {
    console.log('Trying with connectionId:', connectionId);
    
    const dataRes = await fetch(`/api/tabledata?connectionId=${connectionId}&tableName=${encodeURIComponent(tableName)}`);
    const schemaRes = await fetch(`/api/getschema?connectionId=${connectionId}`);

    // If connectionId fails (e.g., connection was deleted), try with projectId
    if (!dataRes.ok || !schemaRes.ok) {
      console.log('Connection not found, falling back to projectId:', projectId);
      
      if (projectId) {
        const dataResFallback = await fetch(`/api/tabledata?projectId=${projectId}&tableName=${encodeURIComponent(tableName)}`);
        const schemaResFallback = await fetch(`/api/getschema?projectId=${projectId}`);
        
        if (!dataResFallback.ok || !schemaResFallback.ok) {
          const dataErr = await dataResFallback.json().catch(() => ({}));
          const schemaErr = await schemaResFallback.json().catch(() => ({}));
          throw new Error(dataErr.error || schemaErr.error || 'Failed to fetch data');
        }
        
        const [dataJson, schemaJson] = await Promise.all([
          dataResFallback.json(),
          schemaResFallback.json()
        ]);

        const tableData = dataJson.data || [];
        const fullSchema = schemaJson.schema;
        const tableSchema = fullSchema?.[tableName] || null;

        console.log('Fallback fetcher result:', { 
          dataLength: tableData?.length, 
          hasSchema: !!tableSchema,
          tableName,
          fallbackUsed: true 
        });

        return {
          data: Array.isArray(tableData) ? tableData : [],
          tableSchema,
          fullSchema,
          lastIntrospectionAt: schemaJson.lastIntrospectionAt,
          isStale: schemaJson.isStale || false
        };
      } else {
        const dataErr = await dataRes.json().catch(() => ({}));
        const schemaErr = await schemaRes.json().catch(() => ({}));
        throw new Error(dataErr.error || schemaErr.error || 'Failed to fetch data');
      }
    }

    const [dataJson, schemaJson] = await Promise.all([
      dataRes.json(),
      schemaRes.json()
    ]);

    // LOG: Ver la respuesta cruda de /api/tabledata
    console.log('RAW /api/tabledata response:', dataJson);

    const tableData = dataJson.data || [];
    const fullSchema = schemaJson.schema;
    const tableSchema = fullSchema?.[tableName] || null;

    console.log('Fetcher result:', { 
      dataLength: tableData?.length, 
      hasSchema: !!tableSchema,
      tableName,
      connectionId 
    });

    return {
      data: Array.isArray(tableData) ? tableData : [],
      tableSchema,
      fullSchema,
      lastIntrospectionAt: schemaJson.lastIntrospectionAt,
      isStale: schemaJson.isStale || false
    };
  } else if (projectId) {
    // No connectionId provided, use projectId directly
    console.log('No connectionId provided, using projectId:', projectId);
    
    const dataRes = await fetch(`/api/tabledata?projectId=${projectId}&tableName=${encodeURIComponent(tableName)}`);
    const schemaRes = await fetch(`/api/getschema?projectId=${projectId}`);

    if (!dataRes.ok || !schemaRes.ok) {
      const dataErr = await dataRes.json().catch(() => ({}));
      const schemaErr = await schemaRes.json().catch(() => ({}));
      throw new Error(dataErr.error || schemaErr.error || 'Failed to fetch data');
    }

    const [dataJson, schemaJson] = await Promise.all([
      dataRes.json(),
      schemaRes.json()
    ]);

    const tableData = dataJson.data || [];
    const fullSchema = schemaJson.schema;
    const tableSchema = fullSchema?.[tableName] || null;

    console.log('ProjectId fetcher result:', { 
      dataLength: tableData?.length, 
      hasSchema: !!tableSchema,
      tableName,
      projectId 
    });

    return {
      data: Array.isArray(tableData) ? tableData : [],
      tableSchema,
      fullSchema,
      lastIntrospectionAt: schemaJson.lastIntrospectionAt,
      isStale: schemaJson.isStale || false
    };
  } else {
    throw new Error('Either connectionId or projectId is required');
  }
};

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
      refreshInterval: REVALIDATE_SECONDS * 1000,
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