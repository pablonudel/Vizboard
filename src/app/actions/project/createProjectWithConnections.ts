"use server"

import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { 
  type ProjectCreateData,
  type ProjectCreateDraftData,
  validateProject,
  validateProjectDraft
} from "@/lib/projects/schemas";
import { validateConnectionsQuietly } from "./validateConnectionsQuietly";

type ProjectInput = (ProjectCreateData | ProjectCreateDraftData) & { userId: string };

export async function createProjectWithConnections(input: ProjectInput) {
  // Determine if it's a creation or draft based on connections
  const hasConnections = input.connections && input.connections.length > 0;
  
  // Validate with appropriate schema
  const validationResult = hasConnections 
    ? validateProject(input)
    : validateProjectDraft(input);

  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }

  const validatedData = validationResult.data;

  // Crear el proyecto y las conexiones en una transacción
  try {
    const project = await prisma.$transaction(async (tx) => {
      const createdProject = await tx.project.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          isPublic: validatedData.isPublic ?? false,
          userId: input.userId,
        },
      });

      // Guardar cada conexión asociada al proyecto (si las hay)
      const connections = validatedData.connections || [];
      for (const conn of connections) {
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
    const connections = validatedData.connections || [];
    if (connections.length > 0) {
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