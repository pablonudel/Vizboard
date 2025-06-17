"use server";

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";

interface ConnectionValidationResult {
  id: string;
  isValid: boolean;
  error?: string;
}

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
