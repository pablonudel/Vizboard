"use server";

import { withPgConnection } from "@/lib/db/pgConnection";
import { DatabaseConfigSchema } from "@/lib/projects/schemas";

// ==========================================
// 🗄️ DATABASE OPERATIONS - SERVER ACTIONS
// ==========================================

/**
 * Crea el schema de una base de datos analizando su estructura
 */
export default async function CreateDbSchema(dbConfig: unknown) {
  // Validate input
  const validation = DatabaseConfigSchema.safeParse(dbConfig);
  if (!validation.success) {
    throw new Error("Invalid database configuration: " + validation.error.message);
  }

  const config = validation.data;

  try {
    return await withPgConnection(config, async (client) => {
      // Query para obtener información de las tablas
      const tablesQuery = `
        SELECT 
          t.table_name,
          t.table_type,
          obj_description(c.oid) as table_comment
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        WHERE t.table_schema = 'public'
        AND t.table_type = 'BASE TABLE'
        ORDER BY t.table_name;
      `;

      const tablesResult = await client.query(tablesQuery);
      const tables = [];

      for (const table of tablesResult.rows) {
        // Query para obtener información de las columnas
        const columnsQuery = `
          SELECT 
            c.column_name,
            c.data_type,
            c.is_nullable,
            c.column_default,
            c.character_maximum_length,
            c.numeric_precision,
            c.numeric_scale,
            col_description(pgc.oid, c.ordinal_position) as column_comment
          FROM information_schema.columns c
          LEFT JOIN pg_class pgc ON pgc.relname = c.table_name
          WHERE c.table_name = $1
          AND c.table_schema = 'public'
          ORDER BY c.ordinal_position;
        `;

        const columnsResult = await client.query(columnsQuery, [table.table_name]);

        // Query para obtener información de las claves primarias
        const primaryKeysQuery = `
          SELECT kc.column_name
          FROM information_schema.table_constraints tc
          JOIN information_schema.key_column_usage kc 
            ON tc.constraint_name = kc.constraint_name
          WHERE tc.table_name = $1
          AND tc.constraint_type = 'PRIMARY KEY'
          AND tc.table_schema = 'public';
        `;

        const primaryKeysResult = await client.query(primaryKeysQuery, [table.table_name]);

        // Query para obtener información de las claves foráneas
        const foreignKeysQuery = `
          SELECT 
            kc.column_name,
            rc.referenced_table_name,
            rc.referenced_column_name
          FROM information_schema.key_column_usage kc
          JOIN information_schema.referential_constraints rc 
            ON kc.constraint_name = rc.constraint_name
          WHERE kc.table_name = $1
          AND kc.table_schema = 'public';
        `;

        const foreignKeysResult = await client.query(foreignKeysQuery, [table.table_name]);

        // Query para obtener índices
        const indexesQuery = `
          SELECT 
            i.relname as index_name,
            a.attname as column_name,
            ix.indisunique as is_unique
          FROM pg_class t
          JOIN pg_index ix ON t.oid = ix.indrelid
          JOIN pg_class i ON i.oid = ix.indexrelid
          JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
          WHERE t.relname = $1
          AND t.relkind = 'r'
          ORDER BY i.relname, a.attnum;
        `;

        const indexesResult = await client.query(indexesQuery, [table.table_name]);

        tables.push({
          name: table.table_name,
          type: table.table_type,
          comment: table.table_comment,
          columns: columnsResult.rows.map(col => ({
            name: col.column_name,
            type: col.data_type,
            nullable: col.is_nullable === 'YES',
            default: col.column_default,
            maxLength: col.character_maximum_length,
            precision: col.numeric_precision,
            scale: col.numeric_scale,
            comment: col.column_comment,
            isPrimaryKey: primaryKeysResult.rows.some(pk => pk.column_name === col.column_name),
            foreignKey: foreignKeysResult.rows.find(fk => fk.column_name === col.column_name) || null
          })),
          primaryKeys: primaryKeysResult.rows.map(pk => pk.column_name),
          foreignKeys: foreignKeysResult.rows,
          indexes: indexesResult.rows.reduce((acc: Array<{ name: string; columns: string[]; unique: boolean }>, idx) => {
            const existingIndex = acc.find((i) => i.name === idx.index_name);
            if (existingIndex) {
              existingIndex.columns.push(idx.column_name);
            } else {
              acc.push({
                name: idx.index_name,
                columns: [idx.column_name],
                unique: idx.is_unique
              });
            }
            return acc;
          }, [])
        });
      }

      return {
        database: config.database,
        host: config.host,
        port: config.port,
        tables,
        generatedAt: new Date().toISOString(),
        totalTables: tables.length,
        totalColumns: tables.reduce((sum, table) => sum + table.columns.length, 0)
      };
    });
  } catch (error) {
    console.error("Error creating database schema:", error);
    throw new Error(`Failed to create database schema: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
