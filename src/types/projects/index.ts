// Main project types (actively used)
export type {
  BaseProject, ProjectDraft, ProjectListItem, ProjectWithConnections
} from "./consolidated";

// Main connection types (actively used)
export type {
  ConnectionDraft,
  DatabaseConfig, DbConnection,
  DbConnectionWithConfig, ValidationResult, ValidationStatus
} from "./consolidated";

// Main database schema types (actively used)
export type {
  ColumnSchema, DatabaseSchema, KnexColumnSchema, KnexDatabaseSchema, KnexForeignKeySchema, TableSchema
} from "./consolidated";

// Main response types (actively used)
export type {
  ActionResponse,
  ConnectionValidationResponse
} from "./consolidated";

// BACKWARD COMPATIBILITY (LEGACY) - Avoid using these types in new code

// Legacy dashboard types - these are deprecated
export type {
  project,
  projectCard,
  ProjectCard
} from "./consolidated";

// Aliases for compatibility
export type {
  DbConnection as DatabaseConnection, DatabaseConfig as dbConfig, BaseProject as Project
} from "./consolidated";

// Re-export legacy types from old files (for migration period only)
export type {
  dbConfig as LegacyDbConfig, project as LegacyProject,
  projectCard as LegacyProjectCard
} from "./project";


// Prisma types
export type { JsonValue } from "./consolidated";
