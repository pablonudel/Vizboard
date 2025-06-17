"use server";

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { ProjectRevalidateSchema } from "@/lib/projects/schemas";
import { revalidatePath, revalidateTag } from "next/cache";
import CreateDbSchema from "./database";

// ==========================================
// 🔄 REVALIDATION OPERATIONS - SERVER ACTIONS
// ==========================================

/**
 * Revalida todas las conexiones de un proyecto
 */
export async function revalidateProjectConnections(projectId: string, userId: string) {
  // Validate input
  const validation = ProjectRevalidateSchema.safeParse({ 
    projectId, 
    connectionIds: undefined // Revalidar todas las conexiones
  });

  if (!validation.success) {
    return { 
      success: false, 
      error: "Invalid input: " + validation.error.message 
    };
  }

  try {
    // Verificar que el proyecto pertenece al usuario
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
        // Desencriptar configuración
        const dbAccess = decryptDbConfig(connection.dbAccess);
        
        // Probar la conexión
        await withPgConnection(dbAccess, async (client) => {
          await client.query('SELECT 1 as test');
          return true;
        });

        // Actualizar estado en la BD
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

      } catch (connectionError) {
        // Actualizar estado de error en la BD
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

    // Revalidar la ruta del proyecto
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

/**
 * Revalida el schema de base de datos de un proyecto
 */
export async function revalidateProjectSchema(projectId: string): Promise<{ success: boolean; error?: string; lastIntrospectionAt?: string }> {
  // Validate input
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  try {
    // Buscar el proyecto y su primera conexión válida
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

    const connection = project.dbconnections[0];
    const dbAccess = decryptDbConfig(connection.dbAccess);
    
    // Obtener el schema actualizado
    const dbSchema = await CreateDbSchema(dbAccess);
    const now = new Date();
    
    // Actualizar la conexión con el nuevo schema
    await prisma.dbConnection.update({
      where: { id: project.dbconnections[0].id },
      data: { 
        dbSchema: JSON.stringify(dbSchema), 
        lastIntrospectionAt: now 
      }
    });
    
    return { success: true, lastIntrospectionAt: now.toISOString() };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Revalida el cache de schema de un proyecto específico
 */
export async function revalidateProjectSchemaCache(projectId: string) {
  // Validate input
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
