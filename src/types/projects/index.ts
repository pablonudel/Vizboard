// Main project types (oficiales y activos)
export type {
	BaseProject,
	ProjectDraft,
	ProjectListItem,
	ProjectWithConnections,
} from "./consolidated"

// Main connection types (oficiales y activos)
export type {
	ConnectionDraft,
	DatabaseConfig,
	DbConnection,
	DbConnectionWithConfig,
	ValidationResult,
	ValidationStatus,
} from "./consolidated"

// Main database schema types (oficiales y activos)
export type {
	ColumnSchema,
	DatabaseSchema,
	KnexColumnSchema,
	KnexDatabaseSchema,
	KnexForeignKeySchema,
	TableSchema,
} from "./consolidated"

// Main response types (oficiales y activos)
export type {
	ActionResponse,
	ConnectionValidationResponse,
} from "./consolidated"

// Prisma types
export type { JsonValue } from "./consolidated"
