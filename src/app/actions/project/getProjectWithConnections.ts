"use server";

import { auth } from "@/lib/auth/auth";
import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import prisma from "@/lib/db/prisma";
import { z } from "zod";

// Schema para validar el ID del proyecto
const ProjectIdSchema = z.string().min(1, "Project ID is required");

export async function getProjectWithConnections(projectId: string) {
  try {
    // Validar entrada
    const validation = ProjectIdSchema.safeParse(projectId);
    if (!validation.success) {
      return { 
        success: false, 
        error: "Invalid project ID: " + validation.error.message
      };
    }

    const session = await auth();
    
    if (!session?.user?.id) {
      return { 
        success: false, 
        error: "Authentication required" 
      };
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        dbconnections: true,
      }
    });

    if (!project) {
      return { 
        success: false, 
        error: "Project not found" 
      };
    }

    // Verify ownership
    if (project.userId !== session.user.id) {
      return { 
        success: false, 
        error: "Unauthorized: You can only access your own projects" 
      };
    }

    // Transform the data to match the expected format
    const databases = project.dbconnections.map(conn => {
      try {
        // Desencriptar los datos de conexión
        const dbAccess = decryptDbConfig(conn.dbAccess);
        return {
          id: conn.id,
          title: conn.title,
          host: dbAccess.host,
          port: dbAccess.port,
          database: dbAccess.database,
          user: dbAccess.user,
          password: dbAccess.password,
        };
      } catch (error) {
        console.error(`Error decrypting connection ${conn.id}:`, error);
        // En caso de error de desencriptación, retornar valores vacíos
        return {
          id: conn.id,
          title: conn.title,
          host: "",
          port: 5432,
          database: "",
          user: "",
          password: "",
        };
      }
    });

    const result = { 
      success: true, 
      data: {
        id: project.id,
        title: project.title,
        description: project.description,
        isPublic: project.isPublic,
        databases,
      }
    };
    
    return result;
  } catch (error) {
    console.error("Error fetching project with connections:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to fetch project" 
    };
  }
}
