"use server"

import prisma from "@/lib/db/prisma";
import { ProjectDeleteSchema } from "@/lib/projects/schemas";
import { revalidatePath } from "next/cache";

export async function deleteProject(projectId: string, userId: string) {
  // Validate input
  const validation = ProjectDeleteSchema.safeParse({ id: projectId });
  if (!validation.success) {
    return { success: false, error: "Invalid project ID" };
  }

  try {
    // Verificar que el proyecto pertenece al usuario
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        widgets: true,
        dbconnections: true
      }
    });

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    if (project.userId !== userId) {
      return { success: false, error: "Unauthorized" };
    }

    // Eliminar en orden: widgets, conexiones, proyecto
    await prisma.$transaction(async (tx) => {
      // Eliminar widgets
      await tx.widget.deleteMany({
        where: { projectId }
      });

      // Eliminar conexiones de base de datos
      await tx.dbConnection.deleteMany({
        where: { projectId }
      });

      // Eliminar el proyecto
      await tx.project.delete({
        where: { id: projectId }
      });
    });

    // Revalidar la ruta de proyectos
    revalidatePath("/projects");

    return { 
      success: true, 
      message: `Project "${project.title}" deleted successfully` 
    };

  } catch (error) {
    console.error("Error deleting project:", error);
    return { 
      success: false, 
      error: "Failed to delete project" 
    };
  }
}