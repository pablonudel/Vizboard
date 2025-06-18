import CreateDbSchema from "@/app/actions/project/database";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { projectId } = req.query;
  if (!projectId) return res.status(400).json({ error: "Missing projectId" });

  const connections = await prisma.dbConnection.findMany({ where: { projectId: String(projectId) } });
  const results = [];

  for (const conn of connections) {
    try {
      // Use the improved CreateDbSchema with knex-schema-inspector
      const schema = await CreateDbSchema(conn.id);
      results.push({ connectionId: conn.id, success: true, schema });
    } catch (error) {
      console.error(`Failed to introspect connection ${conn.id}:`, error);
      results.push({ 
        connectionId: conn.id, 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
  
  res.status(200).json({ 
    results,
    total: connections.length,
    successful: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length
  });
}