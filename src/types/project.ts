import { JsonValue } from "@prisma/client/runtime/library"

export interface project {
	id?: string
	userId: string
	title: string
	description?: string | null
	dbAccess: JsonValue
	dbSchema: JsonValue
	lastIntrospectionAt?: Date | null
	isPublic: boolean
	createdAt: Date
	updatedAt: Date
	database?: string
	hasValidatedConnections?: boolean
	hasIntrospectedSchemas?: boolean
	validConnections?: number
	totalConnections?: number
}

export interface projectCard {
	id: string
	title: string
	createdAt: string | Date
	database: string
}

export interface dbConfig {
	host: string
	port: number
	user: string
	password: string
	database: string
	ssl: boolean | { rejectUnauthorized: boolean }
}

export interface ColumnSchema {
	name: string
	dataType: string
	isNullable: boolean
	defaultValue: unknown
	maxLength?: number | null
	isPrimaryKey: boolean
	isForeignKey: boolean
}

export interface ForeignKeySchema {
	constraintName: string
	fromTable: string
	fromColumn: string
	toTable: string
	toColumn: string
	onUpdate?: string
	onDelete?: string
}

export interface TableSchema {
	columns: ColumnSchema[]
	primaryKeys: string[]
	foreignKeys: ForeignKeySchema[]
}

export interface DatabaseSchema {
	[tableName: string]: TableSchema
}
