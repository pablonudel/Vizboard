// Table data hooks types

/** Options for useTableData hook */
export interface UseTableDataOptions {
  projectId?: string;
  tableName?: string;
  resetKey?: string; // Add this to force resets when project changes
}

/** Result type for useTableData hook */
export interface TableDataResult<T = unknown> {
  data: T[] | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/** Options for useTableDataWithSchema hook */
export interface UseTableDataWithSchemaOptions {
  projectId?: string;
  tableName?: string;
  resetKey?: string;
  connectionId?: string; // V2 feature: specify which connection to use
}

/** Result type for useTableDataWithSchema hook */
export interface TableDataWithSchemaResult<T = unknown> {
  data: T[] | null;
  tableSchema: unknown | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  lastIntrospectionAt?: string;
  isStale?: boolean;
}
