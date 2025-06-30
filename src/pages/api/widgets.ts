import prisma from '@/lib/db/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { projectId } = req.body;
  if (!projectId || typeof projectId !== 'string') {
    return res.status(400).json({ error: 'Missing projectId' });
  }
  try {
    // TODO: Add proper authentication - this is temporarily insecure
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { widgets: true, orderedWidgetIds: true, isPublic: true, idPublic: true }
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    return res.status(200).json({ 
      widgets: project.widgets || [], 
      orderedWidgetIds: project.orderedWidgetIds || [],
      isPublic: project.isPublic ?? false,
      idPublic: project.idPublic ?? null
    });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch widgets' });
  }
}
