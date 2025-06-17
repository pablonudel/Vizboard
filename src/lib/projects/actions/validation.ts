"use server";

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { z } from "zod";

// Schemas de validación
const ProjectIdSchema = z.string().min(1, "Project ID is required");
const UserIdSchema = z.string().min(1, "User ID is required");

interface ConnectionValidationResult {
  id: string;
  isValid: boolean;
  error?: string;
}

/**
 * Valida las conexiones de un proyecto de forma completa (con respuesta detallada)
 */
export async function validateProjectConnections(projectId: string, userId: string) {
  try {
    // Verificar que el proyecto pertenece al usuario
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
      include: { 
        dbconnections: true 
      }
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    const validationResults = await Promise.allSettled(
      project.dbconnections.map(async (connection) => {
        try {
          // Desencriptar los datos de conexión del campo JSON dbAccess
          const dbAccess = decryptDbConfig(connection.dbAccess);
          const response = await fetch(`${process.env.NEXTAUTH_URL}/api/testdbconnection`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              host: dbAccess.host,
              port: dbAccess.port,
              database: dbAccess.database,
              user: dbAccess.user,
              password: dbAccess.password,
            }),
          });
          
          const result = await response.json();
          return {
            id: connection.id,
            isValid: result.success,
            error: result.error,
          };
        } catch (error) {
          return {
            id: connection.id,
            isValid: false,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      })
    );

    const connectionStatuses: ConnectionValidationResult[] = validationResults.map((result, index) => {
      if (result.status === "fulfilled") {
        return result.value;
      } else {
        return {
          id: project.dbconnections[index].id,
          isValid: false,
          error: "Validation failed",
        };
      }
    });

    const validConnections = connectionStatuses.filter((conn: ConnectionValidationResult) => conn.isValid).length;
    const totalConnections = connectionStatuses.length;

    return {
      success: true,
      validConnections,
      totalConnections,
      connectionStatuses,
    };
  } catch (error) {
    console.error("Error validating project connections:", error);
    return {
      success: false,
      error: "Failed to validate connections",
    };
  }
}

/**
 * Valida las conexiones de un proyecto de forma silenciosa (sin logs extensos)
 */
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

    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
      include: { 
        dbconnections: true 
      }
    });

    if (!project) {
      return { success: false, error: "Project not found or access denied" };
    }

    if (project.dbconnections.length === 0) {
      return { 
        success: true, 
        validConnections: 0, 
        totalConnections: 0,
        message: "No connections to validate"
      };
    }

    let validConnections = 0;
    let hasErrors = false;
    
    // Validar cada conexión
    for (const connection of project.dbconnections) {
      try {
        const dbAccess = decryptDbConfig(connection.dbAccess);
        
        // Probar la conexión usando withPgConnection
        const isValid = await withPgConnection(dbAccess, async () => {
          // Si llegamos aquí, la conexión es válida
          return true;
        });
        
        if (isValid) {
          validConnections++;
        }
      } catch (error) {
        hasErrors = true;
        // Log silencioso solo para debugging
        console.log(`Connection ${connection.id} validation failed:`, error instanceof Error ? error.message : "Unknown error");
      }
    }

    return {
      success: true,
      validConnections,
      totalConnections: project.dbconnections.length,
      hasErrors,
      message: `${validConnections}/${project.dbconnections.length} connections are valid`
    };

  } catch (error) {
    console.error("Error in validateConnectionsQuietly:", error);
    return {
      success: false,
      error: "Failed to validate connections",
    };
  }
}
