import CreateDbSchema from "@/app/actions/project/createDbSchema";
import prisma from "@/lib/db/prisma";
import { REVALIDATE_SECONDS } from "@/lib/revalidate";
import { DatabaseSchema } from "@/types/project";
import type { NextApiRequest, NextApiResponse } from 'next';

type GetSchemaResponse = {
  schema: DatabaseSchema | null;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GetSchemaResponse & { lastIntrospectionAt?: string; isStale?: boolean }>
) { 
  if (req.method !== 'POST') {
    return res.status(405).json({ schema: null, error: 'Method Not Allowed' });
  }

  const { projectId } = req.body;

  if (typeof projectId !== 'string') {
    return res.status(400).json({ schema: null, error: 'Missing projectId.' });
  }

  let dbSchema: DatabaseSchema | null = null;
  let reIntrospectNeeded = false;
  let lastIntrospection: Date | null = null;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { dbSchema: true, lastIntrospectionAt: true }
    });

    if (project && project.dbSchema) {
      dbSchema = project.dbSchema as unknown as DatabaseSchema;
      lastIntrospection = project.lastIntrospectionAt;
      // Check freshness of the schema cached in the internal DB
      const now = new Date();
      const revalidateMs = REVALIDATE_SECONDS * 1000; // Usar variable global
      // re-introspect if the schema is very old (more than revalidateMs) or undefined
      if (!lastIntrospection || (now.getTime() - lastIntrospection.getTime() > revalidateMs)) {
        reIntrospectNeeded = true;
      }
    } else {
      reIntrospectNeeded = true;
    }

    if (reIntrospectNeeded) {
      try {
        console.log(`Schema for project ${projectId} is stale or missing. Re-introspecting...`);
        dbSchema = await CreateDbSchema(projectId);
        lastIntrospection = new Date();
        console.log(`Schema re-introspected and updated for project ${projectId}.`);
      } catch {
        return res.status(500).json({ schema: null, error: "Could not introspect database schema.", lastIntrospectionAt: lastIntrospection?.toISOString(), isStale: true });
      }
    }

    if (!dbSchema) {
      return res.status(500).json({ schema: null, error: "Could not retrieve or introspect database schema.", lastIntrospectionAt: lastIntrospection?.toISOString(), isStale: true });
    }

    res.status(200).json({ schema: dbSchema, lastIntrospectionAt: lastIntrospection?.toISOString(), isStale: false });

  } catch (error) {
    console.error(`API Route /api/get-project-schema-internal error for project ${projectId}:`, error);
    res.status(500).json({ schema: null, error: "Failed to retrieve or introspect database schema." });
  }
}
