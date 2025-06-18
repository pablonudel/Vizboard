import CreateDbSchema from "@/app/actions/project/database";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { connectionId } = req.query;
  console.log('getschema API called with:', { connectionId, query: req.query });
  
  if (!connectionId || typeof connectionId !== "string") {
    console.error('Missing or invalid connectionId:', connectionId);
    return res.status(400).json({ error: "Missing connectionId" });
  }
  
  const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  let schema = connection.dbSchema;
  if (!schema) {
    try {
      // Introspect if no schema is saved - now using the improved CreateDbSchema
      const schemaResult = await CreateDbSchema(connectionId);
      schema = schemaResult;
    } catch (error) {
      console.error("Failed to introspect database schema:", error);
      return res.status(500).json({ error: "Failed to introspect database schema" });
    }
  }
  
  res.status(200).json({ 
    schema,
    lastIntrospectionAt: connection.lastIntrospectionAt,
    isStale: connection.lastIntrospectionAt ? 
      (Date.now() - connection.lastIntrospectionAt.getTime()) > (24 * 60 * 60 * 1000) : // 24 hours
      true
  });
}
