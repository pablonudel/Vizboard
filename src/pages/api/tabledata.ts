import { GetTableData } from "@/app/actions/dashboard/getTableData";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const params = req.method === 'POST' ? req.body : req.query;
  const { connectionId, tableName } = params;

  console.log('tabledata API called with:', { connectionId, tableName, method: req.method });

  if (!tableName) {
    console.error('Missing tableName');
    return res.status(400).json({ error: "Missing tableName" });
  }

  if (!connectionId) {
    return res.status(400).json({ error: "Missing connectionId" });
  }

  const connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  console.log('Using direct connection:', {
    connectionId: connection.id,
    title: connection.title,
    hasDbAccess: !!connection.dbAccess
  });

  const result = await GetTableData(String(connection.dbAccess), String(tableName));

  if (result.error) {
    return res.status(500).json({ error: result.error });
  }

  res.status(200).json({ data: result.data });
}
