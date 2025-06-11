// src/hooks/useTableDataWithSchema.ts
import { useCallback } from 'react';
import useSWR from 'swr';

interface UseTableDataWithSchemaOptions {
  projectId?: string;
  tableName?: string;
  resetKey?: string;
}

interface TableDataWithSchemaResult<T = unknown> {
  data: T[] | null;
  tableSchema: unknown | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// Fetcher que obtiene datos y esquema usando tus APIs existentes
const fetcher = async (url: string, { arg }: { arg: { projectId: string; tableName: string } }) => {
  console.log('Fetcher called with:', arg);
  
  // Fetch datos
  const dataRes = await fetch('/api/tabledata', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(arg),
  });

  // Fetch esquema usando tu API existente
  const schemaRes = await fetch('/api/getschema', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId: arg.projectId }),
  });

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
  const tableSchema = fullSchema?.[arg.tableName] || null;

  console.log('Fetcher result:', { 
    dataLength: tableData?.length, 
    hasSchema: !!tableSchema,
    tableName: arg.tableName 
  });

  return {
    data: Array.isArray(tableData) ? tableData : [],
    tableSchema,
    fullSchema
  };
};

export function useTableDataWithSchema<T = unknown>({ 
  projectId, 
  tableName, 
  resetKey 
}: UseTableDataWithSchemaOptions): TableDataWithSchemaResult<T> {
  
  // Crear una key más específica que incluya TODOS los parámetros
  const swrKey: [string, string, string, string?] | null = projectId && tableName
    ? ['/api/tabledata-with-schema', projectId, tableName, resetKey]
    : null;

  console.log('SWR Key:', swrKey);

  const { data, error, isLoading, mutate } = useSWR(
    swrKey,
    (args: [string, string, string, string?]) => {
      const [url, pId, tName] = args;
      return fetcher(url, { arg: { projectId: pId, tableName: tName } });
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false, // Cambié a false para evitar revalidaciones automáticas
      dedupingInterval: 0, // Cambié a 0 para permitir requests inmediatos al cambiar proyecto
      errorRetryCount: 2,
      // Forzar revalidación cuando cambie la key
      revalidateOnMount: true,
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
  };
}