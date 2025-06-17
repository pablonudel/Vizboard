"use server"

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { z } from "zod";

// Schemas de validación
const ProjectIdSchema = z.string().min(1, "Project ID is required");
const UserIdSchema = z.string().min(1, "User ID is required");

export async function validateConnectionsQuietly(projectId: string, userId: string) {
  try {
    // Validar entradas
    const projectValidation = ProjectIdSchema.safeParse(projectId);
    const userValidation = UserIdSchema.safeParse(userId);
    
    if (!projectValidation.success) {
      return { success: false, error: "Invalid project ID: " + projectValidation.error.message };
    }
    
    if (!userValidation.success) {
      return { success: false, error: "Invalid user ID: " + userValidation.error.message };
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
    let hasValidConnections = false;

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
          
          // Actualizar el estado de la conexión como inválida
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: { 
              isValid: false,
              validationError: typeof error === 'string' ? error : error.toString(),
              lastIntrospectionAt: new Date()
            }
          });
        } else {
          results.push({
            connectionId: connection.id,
            title: connection.title,
            status: "success"
          });
          hasValidConnections = true;
          
          // Actualizar el estado de la conexión como válida
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: { 
              isValid: true,
              validationError: null,
              lastIntrospectionAt: new Date()
            }
          });
        }
      } catch (connectionError) {
        const errorMessage = connectionError instanceof Error ? connectionError.message : "Unknown error";
        
        results.push({
          connectionId: connection.id,
          title: connection.title,
          status: "failed",
          error: errorMessage
        });
        
        // Actualizar el estado de la conexión como inválida
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: { 
            isValid: false,
            validationError: errorMessage,
            lastIntrospectionAt: new Date()
          }
        });
      }
    }

    const successCount = results.filter(r => r.status === "success").length;

    return {
      success: true,
      hasValidConnections,
      validConnections: successCount,
      totalConnections: results.length,
      results
    };

  } catch (error) {
    console.error("Error validating connections quietly:", error);
    return {
      success: false,
      error: "Failed to validate connections"
    };
  }
}
