import { GetTableData } from "@/app/actions/dashboard/getTableData";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { connectionId, tableName } = req.query;
  console.log('tabledata API called with:', { connectionId, tableName, method: req.method, query: req.query });
  
  if (!connectionId || !tableName) {
    console.error('Missing required params:', { connectionId, tableName });
    return res.status(400).json({ error: "Missing params" });
  }

  const connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  const result = await GetTableData(String(connection.dbAccess), String(tableName));
  
  if (result.error) {
    return res.status(500).json({ error: result.error });
  }
  
  res.status(200).json({ data: result.data });
}
