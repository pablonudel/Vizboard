import { CreateDbSchema } from "@/app/actions/project";
import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { DatabaseSchema } from "@/types/projects/consolidated";
import type { NextApiRequest, NextApiResponse } from "next";

type GetSchemaResponse = {
  tables: DatabaseSchema | null;
  error?: string;
};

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
    // Buscar la conexión y desencriptar los datos
    const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
    if (!connection) {
      return res.status(404).json({ tables: null, error: "Connection not found." });
    }

    const dbAccess = JSON.parse(decrypt(connection.dbAccess as string));
    const schemaResult = await CreateDbSchema(dbAccess);
    const tablesJson = JSON.parse(JSON.stringify(schemaResult)); // Convert to valid JSON

    // Guardar el schema y la fecha de introspección
    await prisma.dbConnection.update({
      where: { id: connectionId },
      data: { dbSchema: tablesJson, lastIntrospectionAt: new Date() },
    });

    res.status(200).json({ tables: tablesJson as DatabaseSchema });
  } catch (error) {
    console.error("Error in /api/createschema:", error);
    res.status(500).json({ tables: null, error: "Failed to create/update database schema." });
  }
}