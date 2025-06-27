"use server";

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { ProjectRevalidateSchema } from "@/lib/projects/schemas";
import { revalidatePath, revalidateTag } from "next/cache";
import CreateDbSchema from "./database";


//Revalidates all connections of a project
export async function revalidateProjectConnections(projectId: string, userId: string) {
  const validation = ProjectRevalidateSchema.safeParse({ 
    projectId, 
    connectionIds: undefined,
  });

  if (!validation.success) {
    return { 
      success: false, 
      error: "Invalid input: " + validation.error.message 
    };
  }

  try {
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
      include: { 
        dbconnections: true 
      }
    });

    if (!project) {
      return { success: false, error: "Project not found or unauthorized" };
    }

    if (project.dbconnections.length === 0) {
      return { 
        success: true, 
        message: "No connections to revalidate",
        results: []
      };
    }

    const results = [];

    for (const connection of project.dbconnections) {
      try {
        // Decrypt configuration
        const dbAccess = decryptDbConfig(connection.dbAccess);
        
        // Test the connection
        const { result, error } = await withPgConnection(dbAccess, async (client) => {
          await client.query('SELECT 1 as test');
          return true;
        });

        if (error) {
          // Update error status in the database
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: {
              isValid: false,
              validationError: error instanceof Error ? error.message : "Unknown error",
              lastIntrospectionAt: new Date(),
            }
          });

          results.push({
            connectionId: connection.id,
            connectionTitle: connection.title,
            status: "failed" as const,
            error: error instanceof Error ? error.message : "Unknown error"
          });
        } else {
          // Update status in the database
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: {
              isValid: true,
              validationError: null,
              lastIntrospectionAt: new Date(),
            }
          });

          results.push({
            connectionId: connection.id,
            connectionTitle: connection.title,
            status: "success" as const,
            message: "Connection validated successfully"
          });
        }
      } catch (connectionError) {
        // Update error status in the database
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: {
            isValid: false,
            validationError: connectionError instanceof Error ? connectionError.message : "Unknown error",
            lastIntrospectionAt: new Date(),
          }
        });

        results.push({
          connectionId: connection.id,
          connectionTitle: connection.title,
          status: "failed" as const,
          error: connectionError instanceof Error ? connectionError.message : "Unknown error"
        });
      }
    }

    // Revalidate the project path
    revalidatePath(`/projects/${projectId}/dashboard`);
    revalidatePath("/projects");

    const successCount = results.filter(r => r.status === "success").length;
    const failedCount = results.filter(r => r.status === "failed").length;

    return {
      success: true,
      message: `Revalidation complete: ${successCount} successful, ${failedCount} failed`,
      results
    };

  } catch (error) {
    console.error("Error revalidating connections:", error);
    return {
      success: false,
      error: "Failed to revalidate connections"
    };
  }
}

// Revalidates the database schema of a project
export async function revalidateProjectSchema(projectId: string): Promise<{ success: boolean; error?: string; lastIntrospectionAt?: string }> {
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  try {
    // Find the project and its first valid connection
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: {
          where: { isValid: true },
          take: 1
        }
      }
    });

    if (!project || !project.dbconnections[0]) {
      return { success: false, error: "Project not found or no valid connections" };
    }

    const connectionId = project.dbconnections[0].id;

    // Get the updated schema with CreateDbSchema
    await CreateDbSchema(connectionId);
    
    const updatedConnection = await prisma.dbConnection.findUnique({
      where: { id: connectionId },
      select: { lastIntrospectionAt: true }
    });
    
    return { 
      success: true, 
      lastIntrospectionAt: updatedConnection?.lastIntrospectionAt?.toISOString() 
    };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

// Revalidates the schema cache of a specific project
export async function revalidateProjectSchemaCache(projectId: string) {
  if (!projectId || typeof projectId !== 'string') {
    return { success: false, error: "Valid project ID is required" };
  }

  try {
    const schemaCacheTag = `db-schema-${projectId}`;
    revalidateTag(schemaCacheTag);
    console.log(`Schema revalidation triggered for project: ${projectId}`);
    return { success: true };
  } catch (error) {
    console.error("Error revalidating schema cache:", error);
    return { 
      success: false, 
      error: "Failed to revalidate schema cache" 
    };
  }
}
