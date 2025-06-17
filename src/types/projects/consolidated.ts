// src/types/projects/consolidated.ts - Sistema de tipos consolidado y organizado
import { JsonValue } from '@prisma/client/runtime/library';

// ==========================================
// 🔧 TIPOS BASE Y PRIMITIVOS
// ==========================================

/** Configuración básica de conexión a base de datos */
export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  title?: string;
  ssl?: boolean | { rejectUnauthorized: boolean };
}

/** Estado de validación de una conexión */
export type ValidationStatus = 'idle' | 'pending' | 'valid' | 'invalid';

/** Resultado de validación */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  timestamp?: Date;
}

// ==========================================
// 🗄️ TIPOS DE BASE DE DATOS Y SCHEMA
// ==========================================

/** Esquema de columna de base de datos */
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

/** Esquema de foreign key */
export interface ForeignKeySchema {
  columnName: string;
  referencedTable: string;
  referencedColumn: string;
  constraintName: string;
}

/** Esquema de tabla */
export interface TableSchema {
  name: string;
  columns: ColumnSchema[];
  foreignKeys: ForeignKeySchema[];
  primaryKeys: string[];
  indexes: { name: string; columns: string[]; unique?: boolean }[];
}

/** Esquema completo de base de datos */
export interface DatabaseSchema {
  tables: TableSchema[];
  version?: string;
  introspectedAt?: Date;
}

// ==========================================
// 🔗 TIPOS DE CONEXIÓN
// ==========================================

/** Conexión de base de datos (desde Prisma/DB) */
export interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  // Campos de validación
  isValid?: boolean | null;
  validationError?: string | null;
  lastIntrospectionAt?: Date | null;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

/** Conexión extendida con configuración desencriptada */
export interface DbConnectionWithConfig extends DbConnection {
  config: DatabaseConfig;
  validationStatus: ValidationStatus;
}

/** Draft de conexión para formularios */
export interface ConnectionDraft {
  id?: string;
  title: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  // Estado del formulario
  validationStatus?: ValidationStatus;
  validationError?: string | null;
}

// ==========================================
// 📁 TIPOS DE PROYECTO
// ==========================================

/** Proyecto base (desde Prisma/DB) */
export interface BaseProject {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  // Datos JSON encriptados
  dbAccess?: JsonValue;
  dbSchema?: JsonValue;
  // Timestamps
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Proyecto con conexiones */
export interface ProjectWithConnections extends BaseProject {
  dbconnections: DbConnection[];
}

/** Proyecto enriquecido para lista/cards */
export interface ProjectListItem extends BaseProject {
  dbconnections: DbConnection[];
  // Campos calculados/enriquecidos
  totalConnections: number;
  validConnections: number;
  hasValidatedConnections: boolean;
  lastValidationDate?: Date;
  // Estado de UI
  isValidating?: boolean;
  validationInProgress?: boolean;
}

/** Proyecto con configuraciones desencriptadas (para edición) */
export interface ProjectWithDecryptedConnections extends BaseProject {
  connections: DbConnectionWithConfig[];
}

/** Draft de proyecto para formularios */
export interface ProjectDraft {
  title: string;
  description: string;
  isPublic: boolean;
  connections: ConnectionDraft[];
}

// ==========================================
// 🃏 TIPOS PARA CARDS/UI (Legacy)
// ==========================================

/** @deprecated Usar ProjectListItem en su lugar */
export interface ProjectCard {
  id: string;
  title: string;
  createdAt: string | Date;
  database: string;
}

/** @deprecated Usar ProjectListItem en su lugar */
export type projectCard = ProjectCard;

/** @deprecated Usar BaseProject en su lugar */
export interface project extends Omit<BaseProject, 'id'> {
  id?: string;
  database?: string;
}

// ==========================================
// 📤 TIPOS DE RESPUESTA
// ==========================================

/** Respuesta estándar de server actions */
export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}

/** Respuesta de validación de conexión */
export interface ConnectionValidationResponse {
  success: boolean;
  isValid: boolean;
  error?: string;
  schema?: DatabaseSchema;
}

// ==========================================
// 🏪 TIPOS DE ESTADO (STORES)
// ==========================================

/** Estado del store de proyectos */
export interface ProjectsStoreState {
  projects: ProjectListItem[];
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  filteredProjects: ProjectListItem[];
}

/** Estado del store de drafts */
export interface ProjectDraftStoreState {
  draft: ProjectDraft;
  isDirty: boolean;
  isSubmitting: boolean;
}

// ==========================================
// 🔧 TIPOS HELPER Y UTILIDADES
// ==========================================

/** Tipo para seleccionar campos específicos de un proyecto */
export type ProjectFields<T extends keyof BaseProject> = Pick<BaseProject, T>;

/** Tipo para crear un proyecto (sin ID, timestamps automáticos) */
export type CreateProjectData = Omit<BaseProject, 'id' | 'createdAt' | 'updatedAt' | 'lastIntrospectionAt'>;

/** Tipo para actualizar un proyecto */
export type UpdateProjectData = Partial<Pick<BaseProject, 'title' | 'description' | 'isPublic'>>;

// ==========================================
// 🔄 RE-EXPORTACIONES PARA COMPATIBILIDAD
// ==========================================

/** Alias para compatibilidad hacia atrás */
export type {
  BaseProject as Project,
  DatabaseConfig as dbConfig,
  DbConnection as DatabaseConnection,
  ConnectionDraft as DbConnectionDraft,
  ProjectWithConnections as ProjectWithDatabases,
};

// Exportar tipos de Prisma para conveniencia
export type { JsonValue };
