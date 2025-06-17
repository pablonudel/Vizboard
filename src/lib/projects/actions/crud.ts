// src/lib/projects/actions/crud.ts - Operaciones CRUD básicas de proyectos
"use server";

import { auth } from "@/lib/auth/auth";
import prisma from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { ProjectCreateSchema, ProjectDeleteSchema, ProjectUpdateSchema } from "../schemas";
import { ActionResponse, ProjectListItem, ProjectWithConnections } from "../types";

/**
 * Obtiene todos los proyectos del usuario autenticado
 */
export async function getUserProjects(): Promise<ActionResponse<ProjectListItem[]>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const projects = await prisma.project.findMany({
      where: { userId: session.user.id },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            projectId: true,
            isValid: true,
            validationError: true,
            lastIntrospectionAt: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const projectsWithStats: ProjectListItem[] = projects.map(project => ({
      ...project,
      totalConnections: project.dbconnections.length,
      validConnections: project.dbconnections.filter(conn => conn.isValid === true).length,
      hasValidatedConnections: project.dbconnections.some(conn => conn.isValid !== null),
      lastValidationDate: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
    }));

    return { success: true, data: projectsWithStats };
  } catch (error) {
    console.error('Error fetching user projects:', error);
    return { success: false, error: "Failed to fetch projects" };
  }
}

/**
 * Obtiene un proyecto específico con todas sus conexiones
 */
export async function getProjectWithConnections(projectId: string): Promise<ActionResponse<ProjectWithConnections>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const project = await prisma.project.findFirst({
      where: { 
        id: projectId,
        userId: session.user.id 
      },
      include: {
        dbconnections: true,
      },
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    const projectWithStats: ProjectWithConnections = {
      ...project,
      totalConnections: project.dbconnections.length,
      validConnections: project.dbconnections.filter(conn => conn.isValid === true).length,
      hasValidatedConnections: project.dbconnections.some(conn => conn.isValid !== null),
      lastValidationDate: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
    };

    return { success: true, data: projectWithStats };
  } catch (error) {
    console.error('Error fetching project:', error);
    return { success: false, error: "Failed to fetch project" };
  }
}

/**
 * Crea un nuevo proyecto con conexiones
 */
export async function createProjectWithConnections(data: unknown): Promise<ActionResponse<ProjectWithConnections>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = ProjectCreateSchema.safeParse(data);
    if (!parsed.success) {
      return { 
        success: false, 
        error: "Invalid data",
        errors: parsed.error.flatten().fieldErrors 
      };
    }

    const { title, description, isPublic, connections } = parsed.data;

    // Crear proyecto y conexiones en una transacción
    const result = await prisma.$transaction(async (tx) => {
      // Crear el proyecto
      const project = await tx.project.create({
        data: {
          userId: session.user.id,
          title,
          description: description || null,
          isPublic: isPublic || false,
        },
        include: {
          dbconnections: true,
        },
      });

      // Crear las conexiones
      const dbConnections = await Promise.all(
        connections.map(conn => 
          tx.dbConnection.create({
            data: {
              projectId: project.id,
              title: conn.title,
              encryptedConfig: encryptDbConfig({
                host: conn.host,
                port: conn.port,
                database: conn.database,
                user: conn.user,
                password: conn.password,
                ssl: false,
              }),
              isValid: null, // Inicializar como null (no validado)
              validationError: null,
            },
          })
        )
      );

      return {
        ...project,
        dbconnections: dbConnections,
      };
    });

    revalidatePath('/projects');
    return { success: true, data: result };
  } catch (error) {
    console.error('Error creating project:', error);
    return { success: false, error: "Failed to create project" };
  }
}

/**
 * Actualiza un proyecto existente
 */
export async function updateProject(data: unknown): Promise<ActionResponse<ProjectWithConnections>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = ProjectUpdateSchema.safeParse(data);
    if (!parsed.success) {
      return { 
        success: false, 
        error: "Invalid data",
        errors: parsed.error.flatten().fieldErrors 
      };
    }

    const { id, title, description, isPublic } = parsed.data;

    const project = await prisma.project.update({
      where: { 
        id,
        userId: session.user.id 
      },
      data: {
        title,
        description: description || null,
        isPublic: isPublic || false,
        updatedAt: new Date(),
      },
      include: {
        dbconnections: true,
      },
    });

    revalidatePath('/projects');
    return { success: true, data: project };
  } catch (error) {
    console.error('Error updating project:', error);
    return { success: false, error: "Failed to update project" };
  }
}

/**
 * Elimina un proyecto y todas sus conexiones
 */
export async function deleteProject(data: unknown): Promise<ActionResponse> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const parsed = ProjectDeleteSchema.safeParse(data);
    if (!parsed.success) {
      return { 
        success: false, 
        error: "Invalid data",
        errors: parsed.error.flatten().fieldErrors 
      };
    }

    const { id } = parsed.data;

    // Eliminar en cascada (conexiones y widgets se eliminan automáticamente por las relaciones)
    await prisma.project.delete({
      where: { 
        id,
        userId: session.user.id 
      },
    });

    revalidatePath('/projects');
    return { success: true };
  } catch (error) {
    console.error('Error deleting project:', error);
    return { success: false, error: "Failed to delete project" };
  }
}
