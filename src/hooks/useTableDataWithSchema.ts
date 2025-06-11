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
const fetcher = async ({ projectId, tableName }: { projectId: string; tableName: string }) => {
  console.log('Fetcher called with:', { projectId, tableName });
  
  // Fetch datos
  const dataRes = await fetch('/api/tabledata', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId, tableName }),
  });

  // Fetch esquema usando tu API existente
  const schemaRes = await fetch('/api/getschema', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId }),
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
  const tableSchema = fullSchema?.[tableName] || null;

  console.log('Fetcher result:', { 
    dataLength: tableData?.length, 
    hasSchema: !!tableSchema,
    tableName 
  });

  return {
    data: Array.isArray(tableData) ? tableData : [],
    tableSchema,
    fullSchema
  };
};

// Helper: genera una key y arg para SWR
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
  resetKey 
}: UseTableDataWithSchemaOptions): TableDataWithSchemaResult<T> {
  const swrKey = getSWRKeyAndArg({ projectId, tableName, resetKey });
  const { data, error, isLoading, mutate } = useSWR(
    swrKey,
    ([, arg]) => fetcher(arg),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 2000,
      errorRetryCount: 2,
      shouldRetryOnError: (error) => error.status >= 500,
      refreshInterval: 120000, // 2 minutos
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