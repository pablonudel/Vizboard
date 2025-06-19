import CreateDbSchema from "@/app/actions/project/database";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Support both GET (new) and POST (legacy)
  const isPost = req.method === 'POST';
  const params = isPost ? req.body : req.query;
  const { connectionId, projectId } = params;
  
  console.log('getschema API called with:', { connectionId, projectId, method: req.method });
  
  let connection;
  
  if (connectionId) {
    // New way: direct connection lookup
    connection = await prisma.dbConnection.findUnique({ where: { id: String(connectionId) } });
    if (!connection) {
      console.error('Connection not found for connectionId:', connectionId);
      return res.status(404).json({ error: "Connection not found" });
    }
    
    console.log('Using direct connection:', {
      connectionId: connection.id,
      title: connection.title,
      hasDbSchema: !!connection.dbSchema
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
      hasDbSchema: !!connection.dbSchema
    });
  } else {
    return res.status(400).json({ error: "Missing connectionId or projectId" });
  }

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
  
  res.status(200).json({ 
    schema,
    lastIntrospectionAt: connection.lastIntrospectionAt,
    isStale: connection.lastIntrospectionAt ? 
      (Date.now() - connection.lastIntrospectionAt.getTime()) > (24 * 60 * 60 * 1000) : // 24 hours
      true
  });
}
