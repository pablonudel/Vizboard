import { CreateDbSchema } from "@/app/actions/project";
import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { projectId } = req.query;
  if (!projectId) return res.status(400).json({ error: "Missing projectId" });

  const connections = await prisma.dbConnection.findMany({ where: { projectId: String(projectId) } });
  const results = [];

  for (const conn of connections) {
    try {
      const dbAccess = JSON.parse(decrypt(conn.dbAccess as string));
      const schema = await CreateDbSchema(dbAccess);
      const schemaJson = JSON.parse(JSON.stringify(schema)); // Convert to valid JSON
      await prisma.dbConnection.update({
        where: { id: conn.id },
        data: { dbSchema: schemaJson, lastIntrospectionAt: new Date() },
      });
      results.push({ connectionId: conn.id, success: true, schema: schemaJson });
    } catch (error) {
      results.push({ connectionId: conn.id, success: false, error: (error as Error).message });
    }
  }
  res.status(200).json({ results });
}