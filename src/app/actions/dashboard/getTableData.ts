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
    try {
      // Direct query, since tableName comes from introspected schema
      const data = await knex(tableName).select('*').limit(100);
      return data;
    } catch (err) {
      console.error('Error querying table:', tableName, err);
      throw new Error(`Table "${tableName}" could not be queried.`);
    }
  });

  if (error) {
    console.error(`Error fetching data for table ${tableName}:`, error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return { error: `Failed to retrieve data for table ${tableName}: ${errorMessage}` };
  }
  
  console.log('GetTableData success, returning data with length:', result?.length);
  return { data: result };
}