"use server"

import prisma from "@/lib/db/prisma";

export async function GetUserProjects(userID: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userID,
    },
    include: {
      projects: {
        orderBy: { updatedAt: 'desc' },
        include: { dbconnections: true }
      }
    }
  })
  
  // Enriquecer los proyectos con información de validación
  const enrichedProjects = user?.projects.map(project => {
    const totalConnections = project.dbconnections.length;
    const validConnections = project.dbconnections.filter(conn => conn.isValid === true).length;
    const hasValidatedConnections = totalConnections > 0 ? validConnections > 0 : undefined;
    
    return {
      ...project,
      totalConnections,
      validConnections,
      hasValidatedConnections,
      lastValidationDate: project.lastIntrospectionAt
    };
  });
  
  return enrichedProjects;
}

export async function GetProject(projectId: string){
  const project = await prisma.project.findUnique({
    where: {id: projectId},
    include: {
      widgets: { orderBy: { createdAt: 'asc' } },
      dbconnections: true
    }
  })
  return project
}