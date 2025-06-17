"use server"

import { DatabaseConfigSchema, type DatabaseConfigData } from "@/lib/projects/schemas";
import { ColumnSchema, DatabaseSchema, ForeignKeySchema } from "@/types/project";
import Knex from 'knex';
import schemaInspector from 'knex-schema-inspector';
import { ForeignKey } from "knex-schema-inspector/dist/types/foreign-key";

export default async function CreateDbSchema(dbAccess: DatabaseConfigData): Promise<DatabaseSchema> {
  // Validar entrada
  const validation = DatabaseConfigSchema.safeParse(dbAccess);
  if (!validation.success) {
    throw new Error("Invalid database configuration: " + validation.error.message);
  }

  const validatedConfig = validation.data;

  // Start connection to DB
  const database = Knex({
    client: 'pg',
    connection: {
      host: validatedConfig.host,
      port: validatedConfig.port,
      user: validatedConfig.user,
      password: validatedConfig.password,
      database: validatedConfig.database,
      ssl: validatedConfig.host === "localhost" ? false : { rejectUnauthorized: false },
    },
  });

  try {
    const inspector = schemaInspector(database);
    const tables = await inspector.tables();
    const dbSchema: DatabaseSchema = {};

    for (const tableName of tables) {
      if (tableName.startsWith('_prisma_') || tableName.startsWith('pg_')) {
        continue;
      }

      const columns = await inspector.columnInfo(tableName);
      const primaryKeysRaw = await inspector.primary(tableName);
      const foreignKeys = await inspector.foreignKeys(tableName);

      const primaryKeys: string[] = Array.isArray(primaryKeysRaw)
        ? primaryKeysRaw
        : primaryKeysRaw
          ? [primaryKeysRaw]
          : [];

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

      const tableForeignKeys: ForeignKeySchema[] = (foreignKeys as ForeignKey[] || []).map(fk => ({
        constraintName: fk.constraint_name ?? "",
        fromTable: fk.table,
        fromColumn: fk.column,
        toTable: fk.foreign_key_table,
        toColumn: fk.foreign_key_column,
        onUpdate: fk.on_update === null ? undefined : fk.on_update,
        onDelete: fk.on_delete === null ? undefined : fk.on_delete,
      }));

      dbSchema[tableName] = {
        columns: tableColumns,
        primaryKeys: primaryKeys as string[],
        foreignKeys: tableForeignKeys,
      };
    }

    return dbSchema;

  } catch (err) {
    console.error("Error en CreateDbSchema:", err);
    throw err;
  } finally {
    await database.destroy();
  }
}