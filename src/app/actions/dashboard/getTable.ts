import { withKnexConnection } from "@/lib/db/knexConnection";

export async function getTableData(encryptedDbAccess: string, tableName: string) {
  if (!encryptedDbAccess || !tableName) {
    return { error: 'Missing database access or table name.' };
  }

  const { result, error } = await withKnexConnection(encryptedDbAccess, async (knex) => {
    // Aquí puedes añadir validación adicional del `tableName` para prevenir SQL injection
    // Por ejemplo, verificar que `tableName` exista en el esquema previamente introspeccionado

    // Consulta la tabla y devuelve los primeros 100 registros como ejemplo
    const data = await knex(tableName).select('*').limit(100);
    return data;
  });

  if (error) {
    console.error(`Error fetching data for table ${tableName}:`, error);
    // En producción, solo devuelve un mensaje genérico al cliente
    return { error: 'Failed to retrieve data for the selected table.' };
  }

  return { data: result };
}