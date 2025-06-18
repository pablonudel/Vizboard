import { JsonValue } from '@prisma/client/runtime/library';

export interface project {
  id?: string,
  userId: string,
  title: string,
  description?: string | null,
  dbAccess: JsonValue,
  dbSchema: JsonValue,
  lastIntrospectionAt?: Date | null,
  isPublic: boolean,
  createdAt: Date,
  updatedAt: Date,
  database?: string,
  // Additional fields for better validation
  hasValidatedConnections?: boolean,
  hasIntrospectedSchemas?: boolean,
  validConnections?: number,
  totalConnections?: number
}

export interface projectCard {
  id: string;
  title: string;
  createdAt: string | Date;
  database: string;
};

export interface dbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl: boolean | { rejectUnauthorized: boolean };
}

export interface ColumnSchema {
  name: string;
  dataType: string;
  isNullable: boolean;
  defaultValue: unknown;
  maxLength?: number | null;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  // Add more `Column` properties (such as `numericPrecision`, `comment`, `isUnique`)
  // if you think they'll be useful for UI or chart/filter logic.
  // For example, `comment` could be used for more user-friendly UI labels.
  // `isUnique` could be useful for suggesting specific search fields.
}

export interface ForeignKeySchema {
  constraintName: string;
  fromTable: string;    // Table containing the FK
  fromColumn: string;   // Column in the `fromTable` table that is the FK
  toTable: string;      // Table referenced by the FK
  toColumn: string;     // Column in the `toTable` table that is the referenced PK
  onUpdate?: string;    // Action on update (e.g., 'CASCADE', 'RESTRICT')
  onDelete?: string;    // Action on delete (e.g., 'CASCADE', 'RESTRICT')
}

export interface TableSchema {
  columns: ColumnSchema[];
  primaryKeys: string[];
  foreignKeys: ForeignKeySchema[];
}

export interface DatabaseSchema {
  [tableName: string]: TableSchema;
}