import CreateDbSchema from "@/app/actions/project/database";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const params = req.method === 'POST' ? req.body : req.query;
  const { connectionId } = params;

  console.log('getschema API called with:', { connectionId, method: req.method });

  if (!connectionId) {
    return res.status(400).json({ error: "Missing connectionId" });
  }

  const connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
  if (!connection) {
    console.error('Connection not found for connectionId:', connectionId);
    return res.status(404).json({ error: "Connection not found" });
  }

  console.log('Using direct connection:', {
    connectionId: connection.id,
    title: connection.title,
    hasDbSchema: !!connection.dbSchema
  });

  let schema = connection.dbSchema;
  if (!schema) {
    try {
      // Introspect if no schema is saved - now using the improved CreateDbSchema
      const schemaResult = await CreateDbSchema(connection.id);
      schema = schemaResult;
    } catch (error) {
      console.error("Failed to introspect database schema:", error);
      return res.status(500).json({ error: "Failed to introspect database schema" });
    }
  }

  res.status(200).json({ schema });
}
