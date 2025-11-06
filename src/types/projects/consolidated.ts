import { JsonValue } from "@prisma/client/runtime/library"

// BASE AND PRIMITIVE TYPES

/** Basic database connection configuration */
export interface DatabaseConfig {
	host: string
	port: number
	user: string
	password: string
	database: string
	title?: string
	ssl?: boolean | { rejectUnauthorized: boolean }
	isExisting?: boolean
}

/** Connection validation status */
export type ValidationStatus = "idle" | "pending" | "valid" | "invalid"

/** Validation result */
export interface ValidationResult {
	isValid: boolean
	error?: string
	timestamp?: Date
}

// DATABASE AND SCHEMA TYPES

/** Database column schema */
export interface ColumnSchema {
	name: string
	type: string
	nullable: boolean
	defaultValue?: string | number | boolean | null
	isPrimaryKey?: boolean
	isAutoIncrement?: boolean
	maxLength?: number
	precision?: number
	scale?: number
}

/** Foreign key schema */
export interface ForeignKeySchema {
	columnName: string
	referencedTable: string
	referencedColumn: string
	constraintName: string
}

/** Table schema */
export interface TableSchema {
	name: string
	columns: ColumnSchema[]
	foreignKeys: ForeignKeySchema[]
	primaryKeys: string[]
	indexes: { name: string; columns: string[]; unique?: boolean }[]
}

/** Database schema */
export interface DatabaseSchema {
	tables: TableSchema[]
	version?: string
	introspectedAt?: Date
}

/** Database column schema (for knex-schema-inspector) */
export interface KnexColumnSchema {
	name: string
	dataType: string
	isNullable: boolean | null
	defaultValue?: string | number | boolean | null
	maxLength?: number | null
	isPrimaryKey: boolean
	isForeignKey: boolean
}

/** Foreign key schema (for knex-schema-inspector) */
export interface KnexForeignKeySchema {
	constraintName: string
	fromTable: string
	fromColumn: string
	toTable: string
	toColumn: string
	onUpdate?: string
	onDelete?: string
}

/** Database schema using knex-schema-inspector format */
export interface KnexDatabaseSchema {
	[tableName: string]: {
		columns: KnexColumnSchema[]
		primaryKeys: string[]
		foreignKeys: KnexForeignKeySchema[]
	}
}

// CONNECTION TYPES

/** Database connection (from Prisma/DB) */
export interface DbConnection {
	id: string
	title: string
	projectId: string
	// Schema data
	dbSchema?: KnexDatabaseSchema | null
	// Validation fields
	isValid?: boolean | null
	validationError?: string | null
	lastIntrospectionAt?: Date | null
	// Timestamps
	createdAt: Date
	updatedAt: Date
}

/** Extended connection with decrypted configuration */
export interface DbConnectionWithConfig extends DbConnection {
	config: DatabaseConfig
	validationStatus: ValidationStatus
}

/** Connection draft for forms */
export interface ConnectionDraft {
	id?: string
	title: string
	host: string
	port: number
	database: string
	user: string
	password: string
	// Form state
	validationStatus?: ValidationStatus
	validationError?: string | null
	isExisting?: boolean
}

// PROJECT TYPES

/** Base project (from Prisma/DB) */
export interface BaseProject {
	id: string
	userId: string
	title: string
	description: string | null
	isPublic: boolean
	idPublic?: string | null
	// Encrypted JSON data
	dbAccess?: JsonValue
	dbSchema?: JsonValue
	// Timestamps
	lastIntrospectionAt?: Date | null
	createdAt: Date
	updatedAt: Date
}

/** Project with connections */
export interface ProjectWithConnections extends BaseProject {
	dbconnections: DbConnection[]
}

/** Enriched project for list/cards */
export interface ProjectListItem extends BaseProject {
	dbconnections: DbConnection[]
	// Calculated/enriched fields
	databases: string[]
	totalConnections: number
	validConnections: number
	hasValidatedConnections: boolean
	lastValidationDate?: Date
	// Schema-related fields
	totalSchemas: number
	validSchemas: number
	hasIntrospectedSchemas: boolean
	lastSchemaIntrospectionAt?: Date
	// Widget-related fields
	widgetCount: number
	// UI state
	isValidating?: boolean
	validationInProgress?: boolean
	isIntrospecting?: boolean
}

/** Project with decrypted configurations (for editing) */
export interface ProjectWithDecryptedConfig extends BaseProject {
	connections: Array<
		DatabaseConfig & {
			id: string
			validationStatus: ValidationStatus
			validationError?: string | null
			isExisting?: boolean
		}
	>
}

/** Project draft for forms */
export interface ProjectDraft {
	title: string
	description: string
	isPublic: boolean
	connections: ConnectionDraft[]
}

// LEGACY TYPES - These are deprecated and should not be used in new code

/** @deprecated Use ProjectListItem instead */
export interface ProjectCard {
	id: string
	title: string
	createdAt: string | Date
	database: string
}

/** @deprecated Use ProjectListItem instead */
export type projectCard = ProjectCard

/** @deprecated Use BaseProject instead */
export interface project extends Omit<BaseProject, "id"> {
	id?: string
	database?: string
}

// RESPONSE TYPES

/** Standard response for server actions */
export interface ActionResponse<T = unknown> {
	success: boolean
	data?: T
	error?: string
	errors?: Record<string, string[]>
}

/** Connection validation response */
export interface ConnectionValidationResponse {
	success: boolean
	isValid: boolean
	error?: string
	schema?: DatabaseSchema
}

/** Project data for editing (returned from getProjectWithConnections) */
export interface ProjectEditData {
	id: string
	title: string
	description: string | null
	isPublic: boolean
	databases: Array<{
		id: string
		title: string
		host: string
		port: number
		database: string
		user: string
		password: string
		isExisting: boolean
		status: "valid" | "invalid" | "pending"
	}>
}

// STATE TYPES - Currently not used, defined in stores directly

// HELPER TYPES - Currently not used directly

// RE-EXPORTS FOR COMPATIBILITY

/** Alias for backward compatibility */
export type {
	DbConnection as DatabaseConnection,
	DatabaseConfig as dbConfig,
	ConnectionDraft as DbConnectionDraft,
	BaseProject as Project,
	ProjectWithConnections as ProjectWithDatabases,
}

// Export Prisma types for convenience
export type { JsonValue }
