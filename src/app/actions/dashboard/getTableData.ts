"use server"

import { withKnexConnection } from "@/lib/db/knexConnection";

export async function GetTableData(encryptedDbAccess: string, tableName: string) {
  if (!encryptedDbAccess || !tableName) {
    return { error: 'Missing database access or table name.' };
  }

  console.log('GetTableData called with:', { 
    hasDbAccess: !!encryptedDbAccess, 
    tableName,
    dbAccessLength: encryptedDbAccess?.length 
  });

  const { result, error } = await withKnexConnection(encryptedDbAccess, async (knex) => {
    console.log('Inside knex connection, attempting to query table:', tableName);
    
    try {
      // First, let's check what tables actually exist using knex query builder
      console.log('Checking if table exists:', tableName);
      
      const existingTables = await knex('information_schema.tables')
        .select('table_name', 'table_schema')
        .where('table_type', 'BASE TABLE')
        .whereRaw('LOWER(table_name) = LOWER(?)', [tableName]);
      
      console.log('Tables matching name:', existingTables);
      
      if (existingTables.length === 0) {
        throw new Error(`Table "${tableName}" not found in any schema`);
      }
      
      // Try to query the table, preferring public schema first
      const publicTable = existingTables.find((t: { table_schema: string; table_name: string }) => t.table_schema === 'public');
      const tableToQuery = publicTable || existingTables[0];
      
      console.log('Querying table:', tableToQuery);
      
      let data;
      if (tableToQuery.table_schema === 'public') {
        // For public schema, query normally
        data = await knex(tableName).select('*').limit(100);
      } else {
        // For other schemas, use schema.table format with proper identifier escaping
        console.log('Using schema.table format:', tableToQuery.table_schema, tableName);
        const fullTableName = `"${tableToQuery.table_schema}"."${tableName}"`;
        data = await knex.raw(`SELECT * FROM ${fullTableName} LIMIT 100`);
        data = data.rows || data; // Handle different response formats
      }
      
      console.log('Query successful, data length:', data?.length);
      return data;
    } catch (queryError) {
      console.error('Query error details:', queryError);
      throw queryError;
    }
  });

  if (error) {
    console.error(`Error fetching data for table ${tableName}:`, error);
    console.error('Full error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      code: (error as { code?: string })?.code
    });
    const errorMessage = error instanceof Error ? error.message : String(error);
    return { error: `Failed to retrieve data for table ${tableName}: ${errorMessage}` };
  }
  
  console.log('GetTableData success, returning data with length:', result?.length);
  return { data: result };
}