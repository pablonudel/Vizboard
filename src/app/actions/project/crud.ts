"use server";

import { auth } from "@/lib/auth/auth";
import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { 
  ProjectUpdateSchema,
  type ProjectCreateData,
  type ProjectCreateDraftData,
  validateProject,
  validateProjectDraft,
  ProjectDeleteSchema
} from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";
import { validateConnectionsQuietly } from "./validation";

// ==========================================
// 🔄 CRUD OPERATIONS - SERVER ACTIONS
// ==========================================

/**
 * Crea un nuevo proyecto con conexiones
 */
export async function createProjectWithConnections(input: (ProjectCreateData | ProjectCreateDraftData) & { userId: string }) {
  // Determine if it's a creation or draft based on connections
  const hasConnections = input.connections && input.connections.length > 0;
  
  // Validate with appropriate schema
  const validationResult = hasConnections 
    ? validateProject(input)
    : validateProjectDraft(input);

  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }

  const validatedData = validationResult.data;

  // Crear el proyecto y las conexiones en una transacción
  try {
    const project = await prisma.$transaction(async (tx) => {
      const createdProject = await tx.project.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          isPublic: validatedData.isPublic ?? false,
          userId: input.userId,
        },
      });

      // Guardar cada conexión asociada al proyecto (si las hay)
      const connections = validatedData.connections || [];
      for (const conn of connections) {
        const encryptedAccess = encrypt(
          JSON.stringify({
            host: conn.host,
            port: conn.port,
            database: conn.database,
            user: conn.user,
            password: conn.password,
          })
        );

        await tx.dbConnection.create({
          data: {
            projectId: createdProject.id,
            title: conn.title,
            dbAccess: encryptedAccess,
            // dbSchema y lastIntrospectionAt pueden quedar null por ahora
          },
        });
      }

      return createdProject;
    });

    // Validate connections silently after creation (only if there are connections)
    let validationResult = null;
    const connections = validatedData.connections || [];
    if (connections.length > 0) {
      try {
        validationResult = await validateConnectionsQuietly(project.id, input.userId);
      } catch (error) {
        console.error("Error validating connections after creation:", error);
        // Don't fail the creation if validation fails
      }
    }

    return { 
      success: true, 
      projectId: project.id,
      validationResult 
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  } finally {
    // Revalidate the projects page to refresh the list
    revalidatePath("/projects");
  }
}

/**
 * Actualiza un proyecto existente
 */
export interface UpdateProjectData {
  id: string;
  title?: string;
  description?: string;
  isPublic?: boolean;
  connections?: Array<{
    id?: string;
    title: string;
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  }>;
}

export async function updateProject(data: UpdateProjectData) {
  try {
    // Validate input data
    const projectValidation = ProjectUpdateSchema.safeParse({
      id: data.id,
      title: data.title,
      description: data.description,
      isPublic: data.isPublic,
    });

    if (!projectValidation.success) {
      return { 
        success: false, 
        error: "Invalid project data: " + projectValidation.error.message 
      };
    }

    const session = await auth();
    
    if (!session?.user?.id) {
      return { 
        success: false, 
        error: "Authentication required" 
      };
    }

    // Verify project ownership
    const project = await prisma.project.findUnique({
      where: { id: data.id },
      select: { userId: true }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    if (project.userId !== session.user.id) {
      return { 
        success: false, 
        error: "Unauthorized: You can only update your own projects" 
      };
    }

    // Update project and connections in a transaction
    await prisma.$transaction(async (tx) => {
      // Update project
      await tx.project.update({
        where: { id: data.id },
        data: {
          title: data.title,
          description: data.description,
          isPublic: data.isPublic,
        },
      });

      // Update connections if provided
      if (data.connections) {
        // Delete existing connections
        await tx.dbConnection.deleteMany({
          where: { projectId: data.id }
        });

        // Create new connections
        if (data.connections.length > 0) {
          for (const conn of data.connections) {
            const encryptedAccess = encrypt(
              JSON.stringify({
                host: conn.host,
                port: conn.port,
                database: conn.database,
                user: conn.user,
                password: conn.password,
              })
            );

            await tx.dbConnection.create({
              data: {
                projectId: data.id,
                title: conn.title,
                dbAccess: encryptedAccess,
              },
            });
          }
        }
      }
    });

    // Revalidate paths
    revalidatePath("/projects");
    revalidatePath(`/projects/${data.id}`);

    // Always validate connections after update to ensure badge is up to date
    let validationResult = null;
    try {
      validationResult = await validateConnectionsQuietly(data.id, session.user.id);
    } catch (error) {
      console.error("Error validating connections after update:", error);
      // Don't fail the update if validation fails
    }

    return { 
      success: true,
      validationResult 
    };
  } catch (error) {
    console.error("Error updating project:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to update project" 
    };
  } finally {
    // Revalidate the projects page to refresh the list
    revalidatePath("/projects");
  }
}

/**
 * Elimina un proyecto y todas sus conexiones relacionadas
 */
export async function deleteProject(projectId: string, userId: string) {
  // Validate input
  const validation = ProjectDeleteSchema.safeParse({ id: projectId });
  if (!validation.success) {
    return { 
      success: false, 
      error: "Invalid project ID: " + validation.error.message 
    };
  }

  try {
    // Verificar que el proyecto existe y pertenece al usuario
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { 
        id: true, 
        title: true, 
        userId: true 
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    if (project.userId !== userId) {
      return { 
        success: false, 
        error: "Unauthorized: You can only delete your own projects" 
      };
    }

    // Eliminar en cascada: widgets → conexiones → proyecto
    await prisma.$transaction(async (tx) => {
      // Los widgets se eliminan automáticamente por la relación en cascada
      
      // Eliminar conexiones explícitamente
      await tx.dbConnection.deleteMany({
        where: { projectId: projectId }
      });

      // Eliminar el proyecto
      await tx.project.delete({
        where: { id: projectId }
      });
    });

    // Revalidar la ruta de proyectos
    revalidatePath("/projects");

    return { 
      success: true, 
      message: `Project "${project.title}" deleted successfully` 
    };

  } catch (error) {
    console.error("Error deleting project:", error);
    return { 
      success: false, 
      error: "Failed to delete project" 
    };
  }
}

/**
 * Obtiene un proyecto con todas sus conexiones
 */
export async function getProjectWithConnections(projectId: string, userId: string) {
  // Validate input
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  try {
    const project = await prisma.project.findFirst({
      where: { 
        id: projectId,
        userId: userId 
      },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            projectId: true,
            dbAccess: true,
            dbSchema: true,
            isValid: true,
            validationError: true,
            lastIntrospectionAt: true,
            createdAt: true,
            updatedAt: true,
          }
        }
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found or you don't have permission to access it" 
      };
    }

    return { 
      success: true, 
      data: project 
    };
  } catch (error) {
    console.error("Error fetching project with connections:", error);
    return { 
      success: false, 
      error: "Failed to fetch project" 
    };
  }
}

/**
 * Obtiene todos los proyectos de un usuario
 */
export async function getUserProjects(userId: string) {
  // Validate input
  if (!userId || typeof userId !== 'string') {
    return { 
      success: false, 
      error: "Valid user ID is required" 
    };
  }

  try {
    const projects = await prisma.project.findMany({
      where: { userId },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            isValid: true,
            validationError: true,
            lastIntrospectionAt: true,
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Calcular estadísticas para cada proyecto
    const projectsWithStats = projects.map(project => ({
      ...project,
      totalConnections: project.dbconnections.length,
      validConnections: project.dbconnections.filter(conn => conn.isValid === true).length,
      hasValidatedConnections: project.dbconnections.some(conn => conn.isValid !== null),
      lastValidationDate: project.dbconnections
        .filter(conn => conn.lastIntrospectionAt)
        .sort((a, b) => new Date(b.lastIntrospectionAt!).getTime() - new Date(a.lastIntrospectionAt!).getTime())[0]?.lastIntrospectionAt || undefined,
    }));

    return { 
      success: true, 
      data: projectsWithStats 
    };
  } catch (error) {
    console.error("Error fetching user projects:", error);
    return { 
      success: false, 
      error: "Failed to fetch projects" 
    };
  }
}
