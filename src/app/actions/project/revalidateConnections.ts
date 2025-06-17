"use server"

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { ProjectRevalidateSchema } from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";

export async function revalidateProjectConnections(projectId: string, userId: string) {
  try {
    // Validar entrada
    const validation = ProjectRevalidateSchema.safeParse({ 
      projectId, 
      connectionIds: [] // Para compatibilidad, aunque no se use en esta función
    });
    
    if (!validation.success) {
      return { 
        success: false, 
        error: "Invalid parameters: " + validation.error.message 
      };
    }

    // Verificar que el proyecto pertenece al usuario
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: true
      }
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (project.userId !== userId) {
      return { success: false, error: "Unauthorized" };
    }

    const results = [];

    // Verificar cada conexión de base de datos
    for (const connection of project.dbconnections) {
      try {
        // Desencriptar las credenciales usando la función centralizada
        const dbAccess = decryptDbConfig(connection.dbAccess);
        
        // Probar la conexión
        const { error } = await withPgConnection(dbAccess, async (client) => {
          await client.query("SELECT 1");
        });

        if (error) {
          results.push({
            connectionId: connection.id,
            title: connection.title,
            status: "failed",
            error: error
          });
        } else {
          results.push({
            connectionId: connection.id,
            title: connection.title,
            status: "success"
          });
          
          // Actualizar la fecha de última introspección
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: { lastIntrospectionAt: new Date() }
          });
        }
      } catch (connectionError) {
        results.push({
          connectionId: connection.id,
          title: connection.title,
          status: "failed",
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
