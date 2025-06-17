"use server";

import prisma from "@/lib/db/prisma";
import { ConnectionDeleteSchema } from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";

// ==========================================
// 🔗 CONNECTION OPERATIONS - SERVER ACTIONS
// ==========================================

/**
 * Elimina una conexión de base de datos específica
 */
export async function deleteConnection(connectionId: string, userId: string) {
  // Validate input
  const validation = ConnectionDeleteSchema.safeParse({ id: connectionId });
  if (!validation.success) {
    return { 
      success: false, 
      error: "Invalid connection ID: " + validation.error.message 
    };
  }

  try {
    // Verificar que la conexión existe y pertenece a un proyecto del usuario
    const connection = await prisma.dbConnection.findFirst({
      where: { 
        id: connectionId,
        project: {
          userId: userId
        }
      },
      include: {
        project: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    if (!connection) {
      return { 
        success: false, 
        error: "Connection not found or you don't have permission to delete it" 
      };
    }

    // Eliminar la conexión
    await prisma.dbConnection.delete({
      where: { id: connectionId }
    });

    // Revalidar las rutas relevantes
    revalidatePath("/projects");
    revalidatePath(`/projects/${connection.project.id}`);

    return { 
      success: true, 
      message: `Connection deleted from project "${connection.project.title}"` 
    };

  } catch (error) {
    console.error("Error deleting connection:", error);
    return { 
      success: false, 
      error: "Failed to delete connection" 
    };
  }
}

/**
 * Obtiene el schema de base de datos almacenado
 */
export async function getProjectSchema(projectId: string) {
  // Validate input
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: {
          select: {
            id: true,
            title: true,
            dbSchema: true,
            lastIntrospectionAt: true
          },
          take: 1
        }
      }
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Filtrar conexiones que tengan schema
    const connectionWithSchema = project.dbconnections.find(conn => conn.dbSchema !== null);
    
    if (!connectionWithSchema?.dbSchema) {
      return { success: false, error: "No schema found for this project" };
    }

    const schema = JSON.parse(connectionWithSchema.dbSchema as string);

    return { 
      success: true, 
      schema,
      lastIntrospectionAt: connectionWithSchema.lastIntrospectionAt
    };
  } catch (error) {
    console.error('Error in getProjectSchema Server Action:', error);
    return { 
      success: false, 
      error: 'Failed to fetch project schema' 
    };
  }
}
