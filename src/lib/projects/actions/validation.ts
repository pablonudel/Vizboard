// src/lib/projects/actions/validation.ts - Validation operations for database connections
"use server";

import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { ActionResponse, DbConfig, ValidationResult } from "../types";

// Simulamos la conexión de MySQL sin importar la librería
async function testDatabaseConnection(config: DbConfig): Promise<boolean> {
  // En un entorno real, aquí iría la lógica de conexión
  // Por ahora simulamos la validación
  try {
    // Validaciones básicas
    if (!config.host || !config.port || !config.database || !config.user) {
      return false;
    }
    
    // Simular conexión (en producción usar mysql2 o la librería apropiada)
    return true;
  } catch {
    return false;
  }
}

/**
 * Valida una configuración de base de datos
 */
export async function validateConnection(config: DbConfig): Promise<ValidationResult> {
  let connection;
  
  try {
    const pool = createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      ssl: config.ssl,
      connectionLimit: 1,
      acquireTimeout: 10000,
      timeout: 10000,
    });

    connection = await pool.getConnection();
    await connection.ping();
    
    // Limpiar el pool
    await pool.end();

    return {
      isValid: true,
    };
  } catch (error) {
    // Limpiar el pool si existe
    if (connection) {
      try {
        connection.release();
      } catch (releaseError) {
        console.error('Error releasing connection:', releaseError);
      }
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';
    
    return {
      isValid: false,
      error: errorMessage,
    };
  }
}

/**
 * Valida las conexiones de un proyecto de forma silenciosa (sin devolver errores)
 */
export async function validateConnectionsQuietly(projectId: string): Promise<void> {
  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: true,
      },
    });

    if (!project || project.dbconnections.length === 0) {
      return;
    }

    // Validar cada conexión
    for (const connection of project.dbconnections) {
      try {
        // Desencriptar datos de conexión
        const config: DbConfig = {
          host: decrypt(connection.host),
          port: parseInt(decrypt(connection.port)),
          database: decrypt(connection.database),
          user: decrypt(connection.user),
          password: decrypt(connection.password),
          ssl: false,
        };

        // Validar conexión
        const result = await validateConnection(config);

        // Actualizar estado en base de datos
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: {
            isValid: result.isValid,
            validationError: result.error || null,
            lastIntrospectionAt: new Date(),
          },
        });
      } catch (error) {
        console.error(`Error validating connection ${connection.id}:`, error);
        
        // Marcar como inválida en caso de error
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: {
            isValid: false,
            validationError: error instanceof Error ? error.message : 'Validation failed',
            lastIntrospectionAt: new Date(),
          },
        });
      }
    }
  } catch (error) {
    console.error('Error in validateConnectionsQuietly:', error);
  }
}

/**
 * Valida las conexiones de un proyecto y devuelve los resultados
 */
export async function validateProjectConnections(projectId: string): Promise<ActionResponse<{ validConnections: number; totalConnections: number }>> {
  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: true,
      },
    });

    if (!project) {
      return {
        success: false,
        error: "Project not found",
      };
    }

    if (project.dbconnections.length === 0) {
      return {
        success: true,
        data: {
          validConnections: 0,
          totalConnections: 0,
        },
      };
    }

    let validConnections = 0;
    const totalConnections = project.dbconnections.length;

    // Validar cada conexión
    for (const connection of project.dbconnections) {
      try {
        // Desencriptar datos de conexión
        const config: DbConfig = {
          host: decrypt(connection.host),
          port: parseInt(decrypt(connection.port)),
          database: decrypt(connection.database),
          user: decrypt(connection.user),
          password: decrypt(connection.password),
          ssl: false,
        };

        // Validar conexión
        const result = await validateConnection(config);

        if (result.isValid) {
          validConnections++;
        }

        // Actualizar estado en base de datos
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: {
            isValid: result.isValid,
            validationError: result.error || null,
            lastIntrospectionAt: new Date(),
          },
        });
      } catch (error) {
        console.error(`Error validating connection ${connection.id}:`, error);
        
        // Marcar como inválida en caso de error
        await prisma.dbConnection.update({
          where: { id: connection.id },
          data: {
            isValid: false,
            validationError: error instanceof Error ? error.message : 'Validation failed',
            lastIntrospectionAt: new Date(),
          },
        });
      }
    }

    return {
      success: true,
      data: {
        validConnections,
        totalConnections,
      },
    };
  } catch (error) {
    console.error('Error validating project connections:', error);
    return {
      success: false,
      error: "Failed to validate connections",
    };
  }
}
