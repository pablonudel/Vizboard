"use server"

import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { z } from "zod";
import { validateConnectionsQuietly } from "./validateConnectionsQuietly";

// Define el esquema de validación para las conexiones
const ConnectionInputSchema = z.object({
  title: z.string(),
  host: z.string(),
  port: z.number(),
  database: z.string(),
  user: z.string(),
  password: z.string(),
});

const ProjectInputSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  isPublic: z.boolean().optional(),
  userId: z.string(),
  connections: z.array(ConnectionInputSchema), // Permitir array vacío
});

type ProjectInput = z.infer<typeof ProjectInputSchema>;

export async function createProjectWithConnections(input: ProjectInput) {
  // Validar datos
  const parsed = ProjectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error };
  }

  // Crear el proyecto y las conexiones en una transacción

  // Crear el proyecto y las conexiones en una transacción
  try {
    const project = await prisma.$transaction(async (tx) => {
      const createdProject = await tx.project.create({
        data: {
          title: input.title,
          description: input.description,
          isPublic: input.isPublic ?? false,
          userId: input.userId,
        },
      });

      // Guardar cada conexión asociada al proyecto
      for (const conn of input.connections) {
        const encryptedAccess = encrypt(
          JSON.stringify({
            host: conn.host,
            port: conn.port,
            database: conn.database,
            user: conn.user,
            password: conn.password,
          })
        );

        await tx.dbConnection.create({
          data: {
            projectId: createdProject.id,
            title: conn.title,
            dbAccess: encryptedAccess,
            // dbSchema y lastIntrospectionAt pueden quedar null por ahora
          },
        });
      }

      return createdProject;
    });

    // Validate connections silently after creation (only if there are connections)
    let validationResult = null;
    if (input.connections.length > 0) {
      try {
        validationResult = await validateConnectionsQuietly(project.id, input.userId);
      } catch (error) {
        console.error("Error validating connections after creation:", error);
        // Don't fail the creation if validation fails
      }
    }

    return { 
      success: true, 
      projectId: project.id,
      validationResult 
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}