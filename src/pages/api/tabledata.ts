import { GetTableData } from "@/app/actions/dashboard/getTableData";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Support both GET (new) and POST (legacy)
  const isPost = req.method === 'POST';
  const params = isPost ? req.body : req.query;
  const { connectionId, tableName, projectId } = params;
  
  console.log('tabledata API called with:', { connectionId, tableName, projectId, method: req.method });
  
  if (!tableName) {
    console.error('Missing tableName');
    return res.status(400).json({ error: "Missing tableName" });
  }

  let connection;
  
  if (connectionId) {
    // New way: direct connection lookup
    connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
    if (!connection) return res.status(404).json({ error: "Connection not found" });
    
    console.log('Using direct connection:', {
      connectionId: connection.id,
      title: connection.title,
      hasDbAccess: !!connection.dbAccess
    });
  } else if (projectId) {
    // Legacy way: find first connection for project
    const project = await prisma.project.findUnique({ 
      where: { id: String(projectId) },
      include: { dbconnections: true }
    });
    
    if (!project) return res.status(404).json({ error: "Project not found" });
    
    connection = project.dbconnections[0];
    if (!connection) return res.status(404).json({ error: "No database connection found for project" });
    
    console.log('Using connection for project:', {
      projectId,
      connectionId: connection.id,
      connectionTitle: connection.title,
      hasDbAccess: !!connection.dbAccess
    });
  } else {
    return res.status(400).json({ error: "Missing connectionId or projectId" });
  }

  const result = await GetTableData(String(connection.dbAccess), String(tableName));
  
  if (result.error) {
    return res.status(500).json({ error: result.error });
  }
  
  res.status(200).json({ data: result.data });
}
