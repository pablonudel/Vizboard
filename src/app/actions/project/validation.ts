"use server";

import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";

/**
 * Complete validation of a project's connections with detailed results
 */
interface ConnectionValidationResult {
  id: string;
  isValid: boolean;
  error?: string;
}

export async function validateProjectConnections(projectId: string, userId: string) {
  try {
    // Verify that the project belongs to the user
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
          // Decrypt the connection data from the JSON field dbAccess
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
 * Quiet connection validation (no UI refresh)
 */
export async function validateConnectionsQuietly(projectId: string, userId: string) {
  // Validate input
  if (!projectId || typeof projectId !== 'string') {
    return { 
      success: false, 
      error: "Valid project ID is required" 
    };
  }

  if (!userId || typeof userId !== 'string') {
    return { 
      success: false, 
      error: "Valid user ID is required" 
    };
  }

  try {
    // Verify that the project belongs to the user
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
      include: { 
        dbconnections: true 
      }
    });

    if (!project) {
      return { success: false, error: "Project not found or unauthorized" };
    }

    // If there are no connections, return success
    if (project.dbconnections.length === 0) {
      return { 
        success: true, 
        validConnections: 0, 
        totalConnections: 0 
      };
    }

    const validationResults = await Promise.allSettled(
      project.dbconnections.map(async (connection) => {
        try {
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

          // Update the connection status in the database
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: {
              isValid: result.success,
              validationError: result.success ? null : result.error,
              lastIntrospectionAt: new Date(),
            }
          });
          
          return {
            id: connection.id,
            isValid: result.success,
            error: result.error,
          };
        } catch (error) {
          // Mark as invalid in case of error
          await prisma.dbConnection.update({
            where: { id: connection.id },
            data: {
              isValid: false,
              validationError: error instanceof Error ? error.message : "Unknown error",
              lastIntrospectionAt: new Date(),
            }
          });
          
          return {
            id: connection.id,
            isValid: false,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      })
    );

    const connectionStatuses = validationResults.map((result, index) => {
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

    const validConnections = connectionStatuses.filter(conn => conn.isValid).length;
    const totalConnections = connectionStatuses.length;

    return {
      success: true,
      validConnections,
      totalConnections,
      connectionStatuses,
    };
  } catch (error) {
    console.error("Error in quiet validation:", error);
    return {
      success: false,
      error: "Failed to validate connections quietly",
    };
  }
}
