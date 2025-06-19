/**
 * Dashboard API - V2 Pure Implementation
 * 
 * Clean V2 API that serves dashboard data in the new multi-connection format.
 */

import { getProjectSchema, getProjectWithConnections } from '@/app/actions/project';
import { auth } from '@/lib/auth/auth';
import prisma from '@/lib/db/prisma';
import {
  Connection,
  DashboardApiResponse,
  ProjectData,
  Schema,
  TableSchema,
  WidgetConfig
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

    if (schemaResult.success && schemaResult.data) {
      connections.push({
        id: 'primary',
        name: 'Primary Database',
        type: project.dbType || 'postgresql',
        status: 'active',
        hasSchema: true,
        lastIntrospectionAt: project.updatedAt
      });

      // Convert legacy schema to V2 format
      schemas['primary'] = {
        connectionId: 'primary',
        tables: schemaResult.data as { [tableName: string]: TableSchema },
        lastIntrospectionAt: project.updatedAt
      };
    }

    // Build V2 response
    const projectData: ProjectData = {
      id: project.id,
      userId: project.userId,
      title: project.title,
      description: project.description,
      isPublic: project.isPublic,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      connections,
      schemas,
      widgets: widgets.map(w => ({
        id: w.id,
        projectId: w.projectId,
        type: w.type as string,
        title: w.title,
        description: w.description,
        order: w.order,
        configs: w.configs as WidgetConfig,
        createdAt: w.createdAt,
        updatedAt: w.updatedAt
      })),
      lastIntrospectionAt: project.updatedAt
    };

    const response: DashboardApiResponse = {
      project: projectData,
      widgets: projectData.widgets
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('Dashboard API error:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}
