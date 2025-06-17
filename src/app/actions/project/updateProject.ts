"use server";

import { auth } from "@/lib/auth/auth";
import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { 
  ProjectUpdateSchema
} from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";
import { validateConnectionsQuietly } from "./validateConnectionsQuietly";

export interface UpdateProjectData {
  id: string;
  title?: string;
  description?: string;
  isPublic?: boolean;
  connections?: Array<{
    id?: string;
    title: string;
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  }>;
}

export async function updateProject(data: UpdateProjectData) {
  try {
    // Validate input data
    const projectValidation = ProjectUpdateSchema.safeParse({
      id: data.id,
      title: data.title,
      description: data.description,
      isPublic: data.isPublic,
    });

    if (!projectValidation.success) {
      return { 
        success: false, 
        error: "Invalid project data: " + projectValidation.error.message 
      };
    }

    const session = await auth();
    
    if (!session?.user?.id) {
      return { 
        success: false, 
        error: "Authentication required" 
      };
    }

    // Verify project ownership
    const project = await prisma.project.findUnique({
      where: { id: data.id },
      select: { userId: true }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    if (project.userId !== session.user.id) {
      return { 
        success: false, 
        error: "Unauthorized: You can only update your own projects" 
      };
    }

    // Update project and connections in a transaction
    await prisma.$transaction(async (tx) => {
      // Update project
      await tx.project.update({
        where: { id: data.id },
        data: {
          title: data.title,
          description: data.description,
          isPublic: data.isPublic,
        },
      });

      // Update connections if provided
      if (data.connections) {
        // Delete existing connections
        await tx.dbConnection.deleteMany({
          where: { projectId: data.id }
        });

        // Create new connections
        if (data.connections.length > 0) {
          for (const conn of data.connections) {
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
                projectId: data.id,
                title: conn.title,
                dbAccess: encryptedAccess,
              },
            });
          }
        }
      }
    });

    // Revalidate paths
    revalidatePath("/projects");
    revalidatePath(`/projects/${data.id}`);

    // Always validate connections after update to ensure badge is up to date
    let validationResult = null;
    try {
      validationResult = await validateConnectionsQuietly(data.id, session.user.id);
    } catch (error) {
      console.error("Error validating connections after update:", error);
      // Don't fail the update if validation fails
    }

    return { 
      success: true,
      validationResult 
    };
  } catch (error) {
    console.error("Error updating project:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to update project" 
    };
  }
}
