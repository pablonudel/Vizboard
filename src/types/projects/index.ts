// src/types/projects/index.ts - Tipos consolidados para proyectos
// Sistema organizado y limpio de tipos

// ==========================================
// 🎯 EXPORTACIONES PRINCIPALES (USAR ESTOS)
// ==========================================

// Tipos de proyecto principales
export type {
  BaseProject,
  ProjectWithConnections,
  ProjectListItem,
  ProjectWithDecryptedConnections,
  ProjectDraft,
  CreateProjectData,
  UpdateProjectData,
} from "./consolidated";

// Tipos de conexión principales
export type {
  DbConnection,
  DbConnectionWithConfig,
  ConnectionDraft,
  DatabaseConfig,
  ValidationStatus,
  ValidationResult,
} from "./consolidated";

// Tipos de esquema de BD
export type {
  DatabaseSchema,
  TableSchema,
  ColumnSchema,
  ForeignKeySchema,
} from "./consolidated";

// Tipos de respuesta y stores
export type {
  ActionResponse,
  ConnectionValidationResponse,
  ProjectsStoreState,
  ProjectDraftStoreState,
} from "./consolidated";

// ==========================================
// 🔄 COMPATIBILIDAD HACIA ATRÁS (LEGACY)
// ==========================================

// Legacy types del dashboard - mantener hasta migración completa
export type {
  project,
  projectCard,
  ProjectCard,
} from "./consolidated";

// Alias para compatibilidad
export type {
  BaseProject as Project,
  DatabaseConfig as dbConfig,
  DbConnection as DatabaseConnection,
} from "./consolidated";

// Re-exportar tipos de archivos antiguos solo si es necesario
export type {
  project as LegacyProject,
  projectCard as LegacyProjectCard,
  dbConfig as LegacyDbConfig,
} from "./project";

// ==========================================
// 🚀 CONVENIENCIAS
// ==========================================

// Prisma types
export type { JsonValue } from "./consolidated";
