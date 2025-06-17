"use server"

import prisma from "@/lib/db/prisma";
import { z } from "zod";

// Schemas de validación
const UserIdSchema = z.string().min(1, "User ID is required");
const ProjectIdSchema = z.string().min(1, "Project ID is required");

export async function GetUserProjects(userID: string) {
  // Validar entrada
  const validation = UserIdSchema.safeParse(userID);
  if (!validation.success) {
    throw new Error("Invalid user ID: " + validation.error.message);
  }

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
  // Validar entrada
  const validation = ProjectIdSchema.safeParse(projectId);
  if (!validation.success) {
    throw new Error("Invalid project ID: " + validation.error.message);
  }

  const project = await prisma.project.findUnique({
    where: {id: projectId},
    include: {
      widgets: { orderBy: { createdAt: 'asc' } },
      dbconnections: true
    }
  })
  return project
}