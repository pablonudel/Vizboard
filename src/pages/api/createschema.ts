import { withKnexConnection } from "@/lib/db/knexConnection";
import prisma from "@/lib/db/prisma";
import { KnexColumnSchema, KnexDatabaseSchema, KnexForeignKeySchema } from "@/types/projects/consolidated";
import schemaInspector from 'knex-schema-inspector';
import type { NextApiRequest, NextApiResponse } from "next";

type GetSchemaResponse = {
  tables: KnexDatabaseSchema | null;
  error?: string;
};

// Interface for knex-schema-inspector foreign key result
interface ForeignKey {
  constraint_name?: string;
  table: string;
  column: string;
  foreign_key_table: string;
  foreign_key_column: string;
  on_update?: string | null;
  on_delete?: string | null;
}

async function createDbSchemaWithKnex(encryptedDbAccess: unknown): Promise<KnexDatabaseSchema> {
  const { result, error } = await withKnexConnection(encryptedDbAccess, async (knex) => {
    console.log('=== SCHEMA GENERATION DEBUG ===');
    
    // Let's see which database we're inspecting
    try {
      const dbNameQuery = await knex.raw('SELECT current_database() as db_name');
      const dbInfo = dbNameQuery.rows?.[0] || dbNameQuery[0];
      console.log('Inspecting database:', dbInfo);
    } catch (dbInfoError) {
      console.log('Could not get database info:', dbInfoError);
    }
    
    const inspector = schemaInspector(knex);
    const tables = await inspector.tables();
    console.log('Raw tables from inspector:', tables);
    
    // Let's also check with direct query to compare
    try {
      const directQuery = await knex.raw(`
        SELECT table_name, table_schema 
        FROM information_schema.tables 
        WHERE table_type = 'BASE TABLE' 
        AND table_schema = 'public'
        ORDER BY table_name
      `);
      const directTables = directQuery.rows?.map((row: { table_name: string }) => row.table_name) || [];
      console.log('Direct query tables:', directTables);
      console.log('Inspector vs Direct comparison:');
      console.log('- Inspector found:', tables);
      console.log('- Direct query found:', directTables);
    } catch (directError) {
      console.log('Direct query failed:', directError);
    }
    
    const dbSchema: KnexDatabaseSchema = {};

    for (const tableName of tables) {
      // Skip internal or metadata tables if they are not relevant to the display
      if (tableName.startsWith('_prisma_') || tableName.startsWith('pg_')) {
        continue;
      }

      // get columns, PK & FK
      const columns = await inspector.columnInfo(tableName);
      const primaryKeysRaw = await inspector.primary(tableName);
      const foreignKeys = await inspector.foreignKeys(tableName);

      // Ensure that primaryKeys is always an array of strings
      const primaryKeys: string[] = Array.isArray(primaryKeysRaw)
        ? primaryKeysRaw
        : primaryKeysRaw
          ? [primaryKeysRaw]
          : [];

      // Map the column information to our `KnexColumnSchema` format
      const tableColumns: KnexColumnSchema[] = columns.map((col) => {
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

      // Map foreign key information to our `KnexForeignKeySchema` format
      const tableForeignKeys: KnexForeignKeySchema[] = (foreignKeys as ForeignKey[] || []).map(fk => ({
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

    console.log('Final schema generated:', Object.keys(dbSchema));
    console.log('=== END SCHEMA GENERATION DEBUG ===');
    return dbSchema;
  });

  if (error) {
    throw error;
  }

  return result!;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GetSchemaResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ tables: null, error: "Method Not Allowed" });
  }

  const { connectionId } = req.body;

  if (typeof connectionId !== "string") {
    return res.status(400).json({ tables: null, error: "Missing or invalid connectionId in request body." });
  }

  try {
    // Find the connection and decrypt the data
    const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
    if (!connection) {
      return res.status(404).json({ tables: null, error: "Connection not found." });
    }

    const dbAccess = connection.dbAccess as string;
    const schema = await createDbSchemaWithKnex(dbAccess);
    const schemaJson = JSON.parse(JSON.stringify(schema)); // Convert to valid JSON

    // Save the schema and introspection date
    await prisma.dbConnection.update({
      where: { id: connectionId },
      data: { dbSchema: schemaJson, lastIntrospectionAt: new Date() },
    });

    res.status(200).json({ tables: schemaJson as KnexDatabaseSchema });
  } catch (error) {
    console.error("Error in /api/createschema:", error);
    res.status(500).json({ tables: null, error: "Failed to create/update database schema." });
  }
}