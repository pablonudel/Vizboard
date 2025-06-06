import CreateDbSchema from "@/app/actions/project/createDbSchema"; // Tu Server Action de introspección
import prisma from "@/lib/db/prisma"; // Tu instancia de Prisma
import { DatabaseSchema } from "@/types/project"; // Tu tipo de esquema
import type { NextApiRequest, NextApiResponse } from 'next';

// Definimos el tipo de respuesta
type GetSchemaResponse = {
  schema: DatabaseSchema | null;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GetSchemaResponse>
) {
  if (req.method !== 'POST') { // Usamos POST porque el projectId es sensible (aunque viene en body)
    return res.status(405).json({ schema: null, error: 'Method Not Allowed' });
  }

  const { projectId } = req.body; // Recibe ambos del frontend/Server Action

  if (typeof projectId !== 'string') {
    return res.status(400).json({ schema: null, error: 'Missing projectId or encryptedDbAccess.' });
  }

  let dbSchema: DatabaseSchema | null = null;
  let reIntrospectNeeded = false;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { dbSchema: true, lastIntrospectionAt: true } // Selecciona solo lo necesario
    });

    if (project && project.dbSchema) {
      dbSchema = project.dbSchema as unknown as DatabaseSchema; // Castea el JSON de Prisma a tu tipo

      // Comprobar frescura del esquema cacheado en la DB interna
      const lastIntrospection = project.lastIntrospectionAt;
      const now = new Date();
      const oneHour = 1000 * 60 * 60; // Ejemplo: 1 hora

      // Si el esquema es muy viejo (más de 1 hora) o no está definido, re-introspeccionar
      if (!lastIntrospection || (now.getTime() - lastIntrospection.getTime() > oneHour)) {
        reIntrospectNeeded = true;
      }
    } else {
      // No hay esquema cacheado, necesitamos introspectar
      reIntrospectNeeded = true;
    }

    if (reIntrospectNeeded) {
      console.log(`Schema for project ${projectId} is stale or missing. Re-introspecting...`);
      // Llama a tu Server Action para hacer la introspección real y guardar en Prisma
      dbSchema = await CreateDbSchema(projectId);
      console.log(`Schema re-introspected and updated for project ${projectId}.`);
    }

    if (!dbSchema) {
      return res.status(500).json({ schema: null, error: "Could not retrieve or introspect database schema." });
    }

    res.status(200).json({ schema: dbSchema });

  } catch (error) {
    console.error(`API Route /api/get-project-schema-internal error for project ${projectId}:`, error);
    // En producción, evita enviar el objeto de error crudo al cliente
    res.status(500).json({ schema: null, error: "Failed to retrieve or introspect database schema." });
  }
}
