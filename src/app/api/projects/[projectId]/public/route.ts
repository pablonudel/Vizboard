import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { nanoid } from 'nanoid';
import { auth } from '@/lib/auth/auth';

// POST /api/projects/[projectId]/public
export async function POST(req: NextRequest, { params }: { params: { projectId: string } }) {
  const session = await auth();
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { projectId } = params;
  const { public: makePublic } = await req.json();

  // Busca el proyecto y verifica que el usuario sea el owner
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { dbconnections: true },
  });
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }
  if (project.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Contar conexiones válidas
  const validConnections = project.dbconnections.filter(conn => conn.isValid === true).length;

  let isPublic = makePublic;
  let idPublic = project.idPublic;

  // Si no hay conexiones válidas, forzar a privado y eliminar idPublic
  if (validConnections === 0) {
    isPublic = false;
    idPublic = null;
  } else if (makePublic) {
    // Genera un nuevo idPublic si no existe o si se quiere regenerar
    idPublic = nanoid(12);
  } else {
    idPublic = null;
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: {
      isPublic,
      idPublic,
    },
    select: { isPublic: true, idPublic: true },
  });

  return NextResponse.json(updated);
}
