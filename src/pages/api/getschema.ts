import { CreateDbSchema } from "@/app/actions/project";
import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { connectionId } = req.query;
  if (!connectionId || typeof connectionId !== "string") {
    return res.status(400).json({ error: "Missing connectionId" });
  }
  const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  let schema = connection.dbSchema;
  if (!schema) {
    try {
      // Introspectar si no hay schema guardado
      const dbAccess = JSON.parse(decrypt(connection.dbAccess as string));
      const schemaResult = await CreateDbSchema(dbAccess);
      const schemaJson = JSON.parse(JSON.stringify(schemaResult)); // Convert to valid JSON
      await prisma.dbConnection.update({
        where: { id: connectionId },
        data: { dbSchema: schemaJson, lastIntrospectionAt: new Date() },
      });
      schema = schemaJson;
    } catch (error) {
      console.error("Failed to introspect database schema:", error);
      return res.status(500).json({ error: "Failed to introspect database schema" });
    }
  }
  res.status(200).json({ schema });
}
