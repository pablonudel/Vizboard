import { GetTableData } from "@/app/actions/dashboard/getTableData";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const params = req.method === 'POST' ? req.body : req.query;
  let { connectionId, projectId, tableName } = params;

  console.log('tabledata API called with:', { connectionId, projectId, tableName, method: req.method });

  if (!tableName) {
    console.error('Missing tableName');
    return res.status(400).json({ error: "Missing tableName" });
  }

  // Si no hay connectionId pero hay projectId, buscar la primera conexión válida del proyecto
  if (!connectionId && projectId) {
    const project = await prisma.project.findUnique({
      where: { id: String(projectId) },
      include: { dbconnections: true },
    });
    if (!project || !project.dbconnections.length) {
      return res.status(404).json({ error: "No connections found for project" });
    }
    // Usar la primera conexión válida
    const validConn = project.dbconnections.find((c) => c.isValid) || project.dbconnections[0];
    connectionId = validConn.id;
  }

  if (!connectionId) {
    return res.status(400).json({ error: "Missing connectionId or projectId with valid connection" });
  }

  const connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  console.log('Using connection:', {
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
