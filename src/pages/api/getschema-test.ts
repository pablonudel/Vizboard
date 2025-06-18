import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { connectionId } = req.query;
  if (!connectionId || typeof connectionId !== "string") {
    return res.status(400).json({ error: "Missing connectionId" });
  }
  
  try {
    const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
    if (!connection) return res.status(404).json({ error: "Connection not found" });

    let schema = connection.dbSchema;
    if (!schema) {
      // Direct API call instead of server action
      const response = await fetch(`${process.env.NEXTAUTH_URL}/api/createschema`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ connectionId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API call failed with status ${response.status}`);
      }

      const result = await response.json();
      schema = result.schema;
    }
    
    res.status(200).json({ 
      schema,
      lastIntrospectionAt: connection.lastIntrospectionAt,
      isStale: connection.lastIntrospectionAt ? 
        (Date.now() - connection.lastIntrospectionAt.getTime()) > (24 * 60 * 60 * 1000) : // 24 hours
        true
    });
  } catch (error) {
    console.error("Failed to get database schema:", error);
    return res.status(500).json({ error: "Failed to get database schema" });
  }
}
