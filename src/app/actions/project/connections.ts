"use server";

import prisma from "@/lib/db/prisma";
import { ConnectionDeleteSchema } from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";

/**
 * Deletes a specific database connection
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
    // Verify that the connection exists and belongs to a user's project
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

    // Delete the connection
    await prisma.dbConnection.delete({
      where: { id: connectionId }
    });

    // Revalidate relevant paths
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
 * Gets the stored database schema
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

    // Filter connections that have a schema
    const connectionWithSchema = project.dbconnections.find(conn => conn.dbSchema !== null);
    
    if (!connectionWithSchema?.dbSchema) {
      return { success: false, error: "No schema found for this project" };
    }

    // Handle both JSON string and object formats
    let schema;
    if (typeof connectionWithSchema.dbSchema === 'string') {
      try {
        schema = JSON.parse(connectionWithSchema.dbSchema);
      } catch (error) {
        console.error('JSON parse error for dbSchema:', error, 'Raw dbSchema:', connectionWithSchema.dbSchema);
        return { success: false, error: "Invalid schema format" };
      }
    } else if (typeof connectionWithSchema.dbSchema === 'object' && connectionWithSchema.dbSchema !== null) {
      // Already an object, use directly
      schema = connectionWithSchema.dbSchema;
    } else {
      console.error('Unexpected dbSchema type:', typeof connectionWithSchema.dbSchema, connectionWithSchema.dbSchema);
      return { success: false, error: "Invalid schema format" };
    }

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
