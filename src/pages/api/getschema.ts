import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const params = req.method === 'POST' ? req.body : req.query;
  let { connectionId, projectId } = params;

  console.log('getschema API called with:', { connectionId, projectId, method: req.method });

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

  try {
    const schema = await getOrCreateDbSchema(String(connectionId));
    res.status(200).json({ schema });
  } catch (error) {
    console.error("Failed to get database schema:", error);
    return res.status(500).json({ error: "Failed to get database schema" });
  }
}
