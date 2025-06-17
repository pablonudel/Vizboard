// Server Action para forzar la reintrospección del esquema manualmente
import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";
import { z } from "zod";
import CreateDbSchema from "./createDbSchema";

// Schema de validación
const ProjectIdSchema = z.string().min(1, "Project ID is required");

export async function revalidateProjectSchema(projectId: string): Promise<{ success: boolean; error?: string; lastIntrospectionAt?: string }> {
  // Validar entrada
  const validation = ProjectIdSchema.safeParse(projectId);
  if (!validation.success) {
    return { success: false, error: "Invalid project ID: " + validation.error.message };
  }

  try {
    // Get project with its first database connection
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { dbconnections: { take: 1 } }
    });

    if (!project || !project.dbconnections[0]) {
      return { success: false, error: "Project or database connection not found" };
    }

    // Decrypt the database access configuration
    const dbAccess = decryptDbConfig(project.dbconnections[0].dbAccess);
    
    const dbSchema = await CreateDbSchema(dbAccess);
    const now = new Date();
    
    // Update the database connection record instead of the project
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
