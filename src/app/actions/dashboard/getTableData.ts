"use server"

import { withKnexConnection } from "@/lib/db/knexConnection";

export async function GetTableData(encryptedDbAccess: string, tableName: string) {
  if (!encryptedDbAccess || !tableName) {
    return { error: 'Missing database access or table name.' };
  }

  const { result, error } = await withKnexConnection(encryptedDbAccess, async (knex) => {
    const data = await knex(tableName).select('*').limit(50);
    return data;
    
  });

  if (error) {
    console.error(`Error fetching data for table ${tableName}:`, error);
    return { error: 'Failed to retrieve data for the selected table.' };
  }
  return { data: result };
}