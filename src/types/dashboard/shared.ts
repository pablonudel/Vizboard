/**
 * Dashboard Types - Implementación oficial consolidada
 *
 * Tipos simplificados para el dashboard con soporte multi-conexión.
 */

// === CONNECTION TYPES ===

export interface Connection {
  id: string;
  name: string;
  type: 'postgresql' | 'mysql' | 'sqlite' | 'mongodb' | string;
  status: 'active' | 'inactive' | 'error';
  lastIntrospectionAt?: Date;
  isDefault?: boolean;
  hasSchema?: boolean;
}

export interface Schema {
  connectionId: string;
  tables: { [tableName: string]: TableSchema };
  lastIntrospectionAt: Date;
  isStale?: boolean;
}

export interface TableSchema {
  name: string;
  columns: { [columnName: string]: ColumnInfo };
  primaryKeys: string[];
  foreignKeys: ForeignKeyInfo[];
  rowCount?: number;
  size?: string;
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: unknown;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
}

export interface ForeignKeyInfo {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

// === PROJECT TYPES ===

export interface ProjectData {
  id: string;
  userId: string;
  title: string;
  description?: string;
  isPublic: boolean;
  idPublic?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  connections: Connection[];
  /**
   * Maps connectionId to a map of tableName to TableSchema.
   * Example: { [connectionId]: { [tableName]: TableSchema } }
   */
  schemas: { [connectionId: string]: { [tableName: string]: TableSchema } };
  widgets: Widget[];
  lastIntrospectionAt?: Date;
}

// === WIDGET TYPES ===

export interface Widget {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  type: string;
  configs: WidgetConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface WidgetConfig {
  connectionId?: string;
  tables?: string[];
  displayOptions?: {
    defaultTable?: string;
    pageSize?: number;
    enableSearch?: boolean;
    enableFilters?: boolean;
  };
  [key: string]: unknown;
}

// === SPECIFIC WIDGET TYPES ===

export interface DatatableWidget extends Widget {
  type: 'datatable';
  configs: DatatableConfig;
}

export interface DatatableConfig extends WidgetConfig {
  connectionId: string;
  tables: string[];
  displayOptions?: {
    defaultTable?: string;
    pageSize?: number;
    enableSearch?: boolean;
    enableFilters?: boolean;
  };
}

// === DATA FILTER TYPES ===

export interface DataFilters {
  [columnName: string]: FilterValue;
}

export type FilterValue = 
  | string 
  | number 
  | boolean 
  | Array<string | number | boolean>
  | { op: 'eq' | 'gt' | 'lt' | 'between' | 'contains'; value: unknown }
  | { from: string; to: string }
  | { values: string[]; mode: 'any' | 'all' };

// === API TYPES ===

export interface DashboardApiResponse {
  project: ProjectData;
  widgets: Widget[];
  recentActivity?: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'widget_created' | 'widget_updated' | 'schema_updated' | 'connection_added';
  title: string;
  description?: string;
  timestamp: Date;
  userId: string;
}

// === HOOK RESULT TYPES ===

export interface UseTableDataResult<T = unknown> {
  data: T[] | null;
  schema: TableSchema | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// === UTILITY FUNCTIONS ===

/**
 * Type guard for datatable widgets
 */
export function isDatatableWidget(widget: Widget): widget is DatatableWidget {
  return widget.type === 'datatable';
}

/**
 * Get valid connections (active with schema)
 */
export function getValidConnections(
  connections: Connection[], 
  schemas: { [connectionId: string]: Schema }
): Connection[] {
  return connections.filter(conn => 
    conn.status === 'active' && 
    conn.hasSchema &&
    schemas[conn.id] && 
    Object.keys(schemas[conn.id].tables).length > 0
  );
}

/**
 * Get connection by ID
 */
export function getConnectionById(connections: Connection[], id: string): Connection | undefined {
  return connections.find(conn => conn.id === id);
}

/**
 * Get schema for connection
 */
export function getSchemaForConnection(
  schemas: { [connectionId: string]: Schema }, 
  connectionId: string
): Schema | undefined {
  return schemas[connectionId];
}

/**
 * Get table names for a connection
 */
export function getTableNamesForConnection(
  schemas: { [connectionId: string]: Schema }, 
  connectionId: string
): string[] {
  const schema = schemas[connectionId];
  return schema ? Object.keys(schema.tables) : [];
}

/**
 * Type guard for ProjectData (única implementación oficial)
 * Retorna true si el objeto tiene conexiones y esquemas válidos.
 */
export function isProjectData(project: ProjectData): boolean {
  return Array.isArray(project.connections) &&
    typeof project.schemas === 'object' &&
    project.connections.length > 0 &&
    Object.keys(project.schemas).length > 0;
}
