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
      // First let's check what database we're connected to
      try {
        const dbNameQuery = await knex.raw('SELECT current_database() as db_name');
        const dbInfo = dbNameQuery.rows?.[0] || dbNameQuery[0];
        console.log('Connected to database:', dbInfo);
      } catch (dbInfoError) {
        console.log('Could not get database info:', dbInfoError);
      }
      
      // First try the exact table name as provided
      console.log('Trying direct query with exact name:', tableName);
      const data = await knex(tableName).select('*').limit(100);
      console.log('Direct query successful, data length:', data?.length);
      return data;
    } catch {
      console.log('Direct query failed, trying to find actual table name...');
      
      // If direct query fails, let's find what tables actually exist
      const existingTables = await knex('information_schema.tables')
        .select('table_name', 'table_schema')
        .where('table_type', 'BASE TABLE')
        .where('table_schema', 'public'); // Focus on public schema
      
      console.log('All available tables:', existingTables.map(t => t.table_name));
      console.log('Looking for table:', tableName);
      
      // Try case-insensitive match
      const matchingTable = existingTables.find(t => 
        t.table_name.toLowerCase() === tableName.toLowerCase()
      );
      
      if (matchingTable) {
        console.log('Found matching table:', matchingTable.table_name);
        const data = await knex(matchingTable.table_name).select('*').limit(100);
        console.log('Query successful with matched name, data length:', data?.length);
        return data;
      }
      
      // If no exact match, try intelligent variations
      const variations = [
        tableName.toLowerCase(),
        tableName.toUpperCase(), 
        tableName.charAt(0).toUpperCase() + tableName.slice(1).toLowerCase(), // Capitalize first letter
        tableName.charAt(0).toLowerCase() + tableName.slice(1), // Lowercase first letter
      ];
      
      // Try singular/plural variations
      if (tableName.endsWith('s')) {
        variations.push(tableName.slice(0, -1)); // Remove 's' -> "accounts" to "account"
        variations.push(tableName.slice(0, -1).charAt(0).toUpperCase() + tableName.slice(1, -1)); // "accounts" to "Account"
      } else {
        variations.push(tableName + 's'); // Add 's' -> "account" to "accounts"  
      }
      
      console.log('Trying variations:', variations);
      
      for (const variation of variations) {
        const varTable = existingTables.find(t => t.table_name === variation);
        if (varTable) {
          console.log('Found table with variation:', variation, '→', varTable.table_name);
          const data = await knex(varTable.table_name).select('*').limit(100);
          console.log('Query successful with variation, data length:', data?.length);
          return data;
        }
      }
      
      throw new Error(`Table "${tableName}" not found. Available tables: ${existingTables.map(t => t.table_name).join(', ')}`);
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