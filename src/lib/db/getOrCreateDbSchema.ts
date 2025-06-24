import prisma from "@/lib/db/prisma";
import CreateDbSchema from "@/app/actions/project/database";

/**
 * Obtiene el esquema guardado de una conexión, o lo introspecta si no existe.
 * Devuelve el objeto de tablas (schema) listo para usar.
 */
export async function getOrCreateDbSchema(connectionId: string): Promise<any> {
  if (!connectionId) throw new Error("Missing connectionId");
  // Buscar el esquema guardado en la base
  const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
  if (!connection) throw new Error("Connection not found");
  let schema = connection.dbSchema;
  if (!schema) {
    // Si no existe, introspectar y devolver
    schema = await CreateDbSchema(connectionId);
  }
  return schema;
}
