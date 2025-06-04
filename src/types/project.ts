// export interface project {
//   title: string, 
//   description?: string, 
//   host: string,
//   port: string,
//   database: string,
//   user: string,
//   password: string
// }

export interface project {
  id?: string,
  usedId: string,
  title: string,
  description?: string,
  dbAccess?: string,
  dbSchema?: JSON,
  lastIntrospectionAt?: Date,
  createdAt?: Date,
  updatedAt?: Date,
}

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