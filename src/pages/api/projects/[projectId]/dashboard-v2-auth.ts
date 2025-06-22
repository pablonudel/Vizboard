/**
 * Dashboard API - V2 Pure Implementation (LEGACY, usa auth() - NextAuth v5+ puede fallar en pages/api)
 *
 * Esta versión se preserva como referencia. Usa la nueva versión con JWT si tienes problemas de compatibilidad.
 */

import { getProjectSchema, getProjectWithConnections } from '@/app/actions/project';
import { auth } from '@/lib/auth/auth';
import prisma from '@/lib/db/prisma';
import {
  Connection,
  Schema
} from '@/types/dashboard/shared';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return handleGetRequest(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetRequest(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authentication
    const session = await auth();
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { projectId } = req.query;
    if (!projectId || typeof projectId !== 'string') {
      return res.status(400).json({ error: 'Missing projectId' });
    }

    // For now, create a simplified response using existing project data
    // This will be enhanced once we have real connections and schemas
    const projectResult = await getProjectWithConnections(projectId, session.user.id);
    if (!projectResult.success || !projectResult.data) {
      return res.status(404).json({ error: projectResult.error || 'Project not found' });
    }

    const project = projectResult.data;
    const schemaResult = await getProjectSchema(projectId, session.user.id);

    // Get widgets from database
    const widgets = await prisma.widget.findMany({
      where: { projectId: projectId },
      orderBy: { order: 'asc' },
    });

    // Create a fallback connection from the existing schema
    const connections: Connection[] = [];
    const schemas: { [connectionId: string]: Schema } = {};

    // ... (resto de la lógica original, igual que antes) ...

    return res.status(200).json({
      project,
      schemas,
      widgets,
      connections,
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}

// Este archivo fue deshabilitado como parte de la limpieza de la implementación V2 (JWT/SWR) del dashboard.
// Si necesitas restaurar la funcionalidad SWR/JWT, consulta la documentación en /Documentación.
