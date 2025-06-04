"use server"

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";
import { ColumnSchema, DatabaseSchema, dbConfig, ForeignKeySchema } from "@/types/project";
import Knex from 'knex';
import schemaInspector from 'knex-schema-inspector';
import { ForeignKey } from "knex-schema-inspector/dist/types/foreign-key";


export default async function CreateDbSchema(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId, userId }
  });
  if (!project) throw new Error("Project not found");

  const dbConfig: dbConfig = decryptDbConfig(project.dbAccess);

  const database = Knex({
    client: 'pg',
    connection: {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      ssl: dbConfig.host === "localhost" ? false : { rejectUnauthorized: false },
    },
  });

  try {
    const inspector = schemaInspector(database);
    const tables = await inspector.tables();
    const dbSchema: DatabaseSchema = {};

    for (const tableName of tables) {
      // Omitir tablas internas o de metadatos si no son relevantes para la visualización
      if (tableName.startsWith('_prisma_') || tableName.startsWith('pg_')) {
        continue;
      }

      const columns = await inspector.columnInfo(tableName);
      const primaryKeysRaw = await inspector.primary(tableName);
      const foreignKeys = await inspector.foreignKeys(tableName);

      // Asegurarse de que primaryKeys sea siempre un array de strings
      const primaryKeys: string[] = Array.isArray(primaryKeysRaw)
        ? primaryKeysRaw
        : primaryKeysRaw
          ? [primaryKeysRaw]
          : [];

      // Mapear la información de las columnas a nuestro formato `ColumnSchema`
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

      // Mapear la información de las claves foráneas a nuestro formato `ForeignKeySchema`
      const tableForeignKeys: ForeignKeySchema[] = (foreignKeys as ForeignKey[] || []).map(fk => ({
        constraintName: fk.constraint_name ?? "",
        fromTable: fk.table,
        fromColumn: fk.column,
        toTable: fk.foreign_key_table,
        toColumn: fk.foreign_key_column,
        onUpdate: fk.on_update === null ? undefined : fk.on_update,
        onDelete: fk.on_delete === null ? undefined : fk.on_delete,
      }));

      // Guardar el esquema completo de la tabla
      dbSchema[tableName] = {
        columns: tableColumns,
        primaryKeys: primaryKeys as string[],
        foreignKeys: tableForeignKeys,
      };
    }

    // // 5. Convertir el objeto del esquema a una cadena JSON
    // const schemaJson = JSON.stringify(dbSchema, null, 2);

    // // 6. Persistir el JSON del esquema usando Prisma
    // // Esto es crucial para almacenar el esquema y evitar introspectar la DB en cada request.
    // await prisma.project.update({
    //   where: { id: projectId },
    //   data: {
    //     // Asegúrate de que tu modelo 'Project' en Prisma tenga un campo como 'dbSchemaCache' de tipo Json/JsonB
    //     dbSchemaCache: schemaJson,
    //     lastIntrospectionAt: new Date(), // Opcional: registrar la última fecha de introspección
    //   },
    // });

    return dbSchema

  } catch (err) {
    console.error("Error en CreateDbSchema:", err);
    throw err;
  } finally {
    await database.destroy();
  }
}