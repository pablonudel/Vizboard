"use server"

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";
import { Column } from "@tanstack/react-table";
import Knex from 'knex';
import schemaInspector from 'knex-schema-inspector';
import { ForeignKey } from "knex-schema-inspector/dist/types/foreign-key";

interface DbAccessConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl?: boolean | { rejectUnauthorized: boolean };
}

// Información detallada de cada columna
interface ColumnSchema {
  name: string;
  dataType: string;         // Tipo de dato SQL (ej. 'text', 'integer', 'timestamp without time zone')
  isNullable: boolean;      // Si la columna puede ser nula
  defaultValue: any;        // Valor por defecto si lo tiene
  maxLength?: number | null; // Longitud máxima para tipos de cadena
  isPrimaryKey: boolean;    // Si es parte de la clave primaria
  isForeignKey: boolean;    // Si es parte de una clave foránea
  // Añade más propiedades de `Column` (como `numericPrecision`, `comment`, `isUnique`)
  // si consideras que te serán útiles para la UI o lógica de gráficos/filtros.
  // Por ejemplo, `comment` podría usarse para etiquetas de UI más amigables.
  // `isUnique` podría ser útil para sugerir campos de búsqueda específicos.
}

// Información de cada clave foránea
interface ForeignKeySchema {
  constraintName: string;
  fromTable: string;    // Tabla que contiene la FK
  fromColumn: string;   // Columna en la tabla `fromTable` que es la FK
  toTable: string;      // Tabla a la que referencia la FK
  toColumn: string;     // Columna en la tabla `toTable` que es la PK referenciada
  onUpdate?: string;    // Acción al actualizar (ej. 'CASCADE', 'RESTRICT')
  onDelete?: string;    // Acción al borrar (ej. 'CASCADE', 'RESTRICT')
}

// Estructura del esquema para cada tabla
interface TableSchema {
  columns: ColumnSchema[];
  primaryKeys: string[];        // Array de nombres de columnas que forman la PK
  foreignKeys: ForeignKeySchema[];
}

// Estructura global del esquema de la base de datos
export interface DatabaseSchema { // Exporta esta interfaz para poder tipar el JSON guardado
  [tableName: string]: TableSchema;
}

export default async function CreateDbSchema(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId, userId }
  });
  if (!project) throw new Error("Project not found");

  const dbConfig: DbAccessConfig = decryptDbConfig(project.dbAccess);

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
      const primaryKeys = await inspector.primary(tableName);
      const foreignKeys = await inspector.foreignKeys(tableName);

      // Mapear la información de las columnas a nuestro formato `ColumnSchema`
      const tableColumns: ColumnSchema[] = columns.map((col: Column) => {
        const isPK = (primaryKeys as string[] || []).includes(col.name);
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
        constraintName: fk.constraint_name,
        fromTable: fk.table,
        fromColumn: fk.column,
        toTable: fk.foreign_key_table,
        toColumn: fk.foreign_key_column,
        onUpdate: fk.on_update,
        onDelete: fk.on_delete,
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