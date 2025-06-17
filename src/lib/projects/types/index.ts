// src/lib/projects/types/index.ts - Tipos consolidados para proyectos
import { JsonValue } from '@prisma/client/runtime/library';

// ==========================================
// TIPOS BÁSICOS DE BASE DE DATOS
// ==========================================

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  title?: string;
  ssl: boolean | { rejectUnauthorized: boolean };
}

export interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  isValid?: boolean | null;
  validationError?: string | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// TIPOS DE PROYECTO
// ==========================================

export interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  dbAccess?: JsonValue;
  dbSchema?: JsonValue;
  lastIntrospectionAt?: Date | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectWithConnections extends Project {
  dbconnections: DbConnection[];
  // Campos enriquecidos del backend
  totalConnections?: number;
  validConnections?: number;
  hasValidatedConnections?: boolean;
  lastValidationDate?: Date;
}

export interface ProjectListItem {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: DbConnection[];
  // Campos calculados
  totalConnections: number;
  validConnections: number;
  hasValidatedConnections: boolean;
  lastValidationDate?: Date;
  // Estado de validación específico
  isValidating?: boolean;
  validationInProgress?: boolean;
}

export interface ProjectCard {
  id: string;
  title: string;
  createdAt: string | Date;
  database: string;
}

// ==========================================
// TIPOS DE ESQUEMA DE BASE DE DATOS
// ==========================================

export interface ColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string | number | boolean | null;
  isPrimaryKey?: boolean;
  isAutoIncrement?: boolean;
  maxLength?: number;
  precision?: number;
  scale?: number;
}

export interface ForeignKeySchema {
  columnName: string;
  referencedTable: string;
  referencedColumn: string;
  constraintName: string;
}

export interface TableSchema {
  name: string;
  columns: ColumnSchema[];
  foreignKeys: ForeignKeySchema[];
  primaryKeys: string[];
  indexes: { name: string; columns: string[]; unique?: boolean }[];
}

export interface DatabaseSchema {
  tables: TableSchema[];
  version?: string;
  introspectedAt?: Date;
}

// ==========================================
// TIPOS DE FORMULARIOS Y DRAFTS
// ==========================================

export interface ConnectionDraft {
  id?: string;
  title: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  isValid?: boolean | null;
  validationError?: string | null;
  status?: 'idle' | 'pending' | 'success' | 'error';
}

export interface ProjectDraft {
  title: string;
  description: string;
  isPublic: boolean;
  connections: ConnectionDraft[];
}

// ==========================================
// TIPOS DE RESPUESTA DE ACCIONES
// ==========================================

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  schema?: DatabaseSchema;
}

// ==========================================
// TIPOS DE STORE/ESTADO
// ==========================================

export interface ProjectsState {
  projects: ProjectListItem[];
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  filteredProjects: ProjectListItem[];
  setProjects: (projects: ProjectListItem[]) => void;
  addProject: (project: ProjectListItem) => void;
  updateProject: (id: string, updates: Partial<ProjectListItem>) => void;
  removeProject: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchTerm: (term: string) => void;
  clearValidationStatus: () => void;
}

export interface ProjectDraftState {
  draft: ProjectDraft;
  isDirty: boolean;
  setTitle: (title: string) => void;
  setDescription: (description: string) => void;
  setIsPublic: (isPublic: boolean) => void;
  addConnection: () => void;
  updateConnection: (index: number, connection: Partial<ConnectionDraft>) => void;
  removeConnection: (index: number) => void;
  resetDraft: () => void;
  loadFromProject: (project: ProjectWithConnections) => void;
  setDirty: (dirty: boolean) => void;
}

// ==========================================
// EXPORTACIONES POR DEFECTO
// ==========================================

export type { JsonValue };
