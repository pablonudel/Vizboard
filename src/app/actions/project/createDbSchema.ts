"use server"

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { ColumnSchema, DatabaseSchema, dbConfig, ForeignKeySchema } from "@/types/project";
import Knex from 'knex';
import schemaInspector from 'knex-schema-inspector';
import { ForeignKey } from "knex-schema-inspector/dist/types/foreign-key";
import { GetProject } from "./getProject";
import { SaveDbSchema } from "./saveSchema";


export default async function CreateDbSchema(projectId: string) {
  // Get project by ID
  const project = await GetProject(projectId)
  if (!project) throw new Error("Project not found");

  // decrypt dbAccess
  const dbAccess: dbConfig = decryptDbConfig(project.dbAccess);

  // Start conection to DB
  const database = Knex({
    client: 'pg',
    connection: {
      host: dbAccess.host,
      port: dbAccess.port,
      user: dbAccess.user,
      password: dbAccess.password,
      database: dbAccess.database,
      ssl: dbAccess.host === "localhost" ? false : { rejectUnauthorized: false },
    },
  });

  try {
    const inspector = schemaInspector(database);
    const tables = await inspector.tables();
    const dbSchema: DatabaseSchema = {};

    for (const tableName of tables) {
      // Skip internal or metadata tables if they are not relevant to the display
      if (tableName.startsWith('_prisma_') || tableName.startsWith('pg_')) {
        continue;
      }

      // get colmuns, PK & FK
      const columns = await inspector.columnInfo(tableName);
      const primaryKeysRaw = await inspector.primary(tableName);
      const foreignKeys = await inspector.foreignKeys(tableName);

      // Ensure that primaryKeys is always an array of strings
      const primaryKeys: string[] = Array.isArray(primaryKeysRaw)
        ? primaryKeysRaw
        : primaryKeysRaw
          ? [primaryKeysRaw]
          : [];

      // Map the column information to our `ColumnSchema` format
      const tableColumns: ColumnSchema[] = columns.map((col) => {
        const isPK = primaryKeys.includes(col.name);
        const isFK = (foreignKeys as ForeignKey[] || []).some(fk => fk.column === col.name);

        return {
          name: col.name,
          dataType: col.data_type,
          isNullable: col.is_nullable,
          defaultValue: col.default_value,
          maxLength: col.max_length,
          isPrimaryKey: isPK,
          isForeignKey: isFK,
        };
      });

      // Map foreign key information to our `ForeignKeySchema` format
      const tableForeignKeys: ForeignKeySchema[] = (foreignKeys as ForeignKey[] || []).map(fk => ({
        constraintName: fk.constraint_name ?? "",
        fromTable: fk.table,
        fromColumn: fk.column,
        toTable: fk.foreign_key_table,
        toColumn: fk.foreign_key_column,
        onUpdate: fk.on_update === null ? undefined : fk.on_update,
        onDelete: fk.on_delete === null ? undefined : fk.on_delete,
      }));

      // Save the complete table schema
      dbSchema[tableName] = {
        columns: tableColumns,
        primaryKeys: primaryKeys as string[],
        foreignKeys: tableForeignKeys,
      };
    }

    // Save the JSON schema to our DB
    await SaveDbSchema(projectId, dbSchema)

    return dbSchema

  } catch (err) {
    console.error("Error en CreateDbSchema:", err);
    throw err;
  } finally {
    await database.destroy();
  }
}