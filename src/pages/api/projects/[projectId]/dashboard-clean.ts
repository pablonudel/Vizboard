/**
 * Dashboard API - Simplified V2 Implementation
 * 
 * Temporary simplified API that serves basic dashboard data.
 * This will be fully implemented once the V2 architecture is complete.
 */

import { auth } from '@/lib/auth/auth';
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

    // For now, return a simple response indicating V2 API is not fully implemented
    // The DataTableConfig component will use the legacy projectData fallback
    return res.status(200).json({
      project: {
        id: projectId,
        connections: [],
        schemas: {},
        widgets: []
      }
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}
