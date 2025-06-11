import { GetTableData } from '@/app/actions/dashboard/getTableData';
import { GetProject } from '@/app/actions/project/crudProjects';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { projectId, tableName } = req.body;
  if (!projectId || !tableName) {
    return res.status(400).json({ error: 'Missing projectId or tableName' });
  }

  try {
    const project = await GetProject(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project database access not found' });
    }
    if (typeof project.dbAccess !== 'string') {
      return res.status(500).json({ error: 'Invalid or missing database access string.' });
    }
    const result = await GetTableData(project.dbAccess, tableName);
    if (result.error) {
      return res.status(500).json({ error: result.error });
    }
    return res.status(200).json({ data: result.data });
  } catch (error: unknown) {
    console.error('API /api/tabledata error:', error);
    if (error instanceof Error) {
      return res.status(500).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
}
