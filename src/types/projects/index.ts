// src/types/projects/index.ts - Tipos consolidados para proyectos
// Sistema organizado y limpio de tipos

// ==========================================
// 🎯 EXPORTACIONES PRINCIPALES (USAR ESTOS)
// ==========================================

// Tipos de proyecto principales
export type {
  BaseProject, CreateProjectData, ProjectDraft, ProjectListItem, ProjectWithConnections, ProjectWithDecryptedConnections, UpdateProjectData
} from "./consolidated";

// Tipos de conexión principales
export type {
  ConnectionDraft,
  DatabaseConfig, DbConnection,
  DbConnectionWithConfig, ValidationResult, ValidationStatus
} from "./consolidated";

// Tipos de esquema de BD
export type {
  ColumnSchema, DatabaseSchema, ForeignKeySchema, TableSchema
} from "./consolidated";

// Tipos de respuesta y stores
export type {
  ActionResponse,
  ConnectionValidationResponse, ProjectDraftStoreState, ProjectsStoreState
} from "./consolidated";

// ==========================================
// 🔄 COMPATIBILIDAD HACIA ATRÁS (LEGACY)
// ==========================================

// Legacy types del dashboard - mantener hasta migración completa
export type {
  project,
  projectCard,
  ProjectCard
} from "./consolidated";

// Alias para compatibilidad
export type {
  DbConnection as DatabaseConnection, DatabaseConfig as dbConfig, BaseProject as Project
} from "./consolidated";

// Re-exportar tipos de archivos antiguos solo si es necesario
export type {
  dbConfig as LegacyDbConfig, project as LegacyProject,
  projectCard as LegacyProjectCard
} from "./project";

// ==========================================
// 🚀 CONVENIENCIAS
// ==========================================

// Prisma types
export type { JsonValue } from "./consolidated";
