import CreateDbSchema from "@/app/actions/project/createDbSchema";
import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { DatabaseSchema } from "@/types/project";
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

    const dbAccess = JSON.parse(decrypt(connection.dbAccess));
    const tables = await CreateDbSchema(dbAccess);

    // Guardar el schema y la fecha de introspección
    await prisma.dbConnection.update({
      where: { id: connectionId },
      data: { dbSchema: tables, lastIntrospectionAt: new Date() },
    });

    res.status(200).json({ tables });
  } catch (error) {
    console.error("Error in /api/createschema:", error);
    res.status(500).json({ tables: null, error: "Failed to create/update database schema." });
  }
}