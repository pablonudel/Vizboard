/**
 * Dashboard API - Functional V2 Implementation
 * 
 * Returns basic dashboard data that works with the DataTableConfig component.
 */

import { getProjectSchema, getProjectWithConnections } from '@/app/actions/project';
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
    const { projectId, userId } = req.query;
    
    if (!projectId || typeof projectId !== 'string') {
      return res.status(400).json({ error: 'Missing projectId' });
    }

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ error: 'Missing userId' });
    }

    console.log('Dashboard API called for project:', projectId, 'userId:', userId);

    // Get project and schema data with better error handling
    let projectResult, schemaResult;
    
    try {
      projectResult = await getProjectWithConnections(projectId, userId);
    } catch (error) {
      console.error('Error fetching project:', error);
      return res.status(500).json({ error: 'Failed to fetch project data' });
    }

    try {
      schemaResult = await getProjectSchema(projectId);
    } catch (error) {
      console.error('Error fetching schema:', error);
      schemaResult = { success: false, error: 'Failed to fetch schema' };
    }

    console.log('Dashboard API results:', {
      projectSuccess: projectResult.success,
      schemaSuccess: schemaResult.success,
      schemaError: schemaResult.success ? null : schemaResult.error
    });

    if (!projectResult.success || !projectResult.data) {
      return res.status(404).json({ error: projectResult.error || 'Project not found' });
    }

    const project = projectResult.data;

    // Create V2-style response with fallback data
    const response = {
      project: {
        id: project.id,
        userId: userId, // Use the provided user ID
        title: project.title,
        description: project.description || null,
        isPublic: project.isPublic,
        createdAt: new Date(), // Fallback date
        updatedAt: new Date(), // Fallback date
        connections: schemaResult.success ? [{
          id: 'primary',
          name: 'Primary Database',
          type: 'postgresql',
          status: 'active' as const,
          hasSchema: true,
          lastIntrospectionAt: new Date()
        }] : [],
        schemas: schemaResult.success ? {
          'primary': {
            connectionId: 'primary',
            tables: schemaResult.schema || {},
            lastIntrospectionAt: new Date()
          }
        } : {},
        widgets: [],
        lastIntrospectionAt: new Date()
      }
    };

    console.log('Dashboard API response structure:', {
      hasConnections: response.project.connections.length > 0,
      hasSchemas: Object.keys(response.project.schemas).length > 0,
      tablesCount: schemaResult.success && schemaResult.schema ? Object.keys(schemaResult.schema).length : 0,
      schemaType: schemaResult.success ? typeof schemaResult.schema : 'N/A'
    });

    return res.status(200).json(response);

  } catch (error) {
    console.error('Dashboard API error:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}
