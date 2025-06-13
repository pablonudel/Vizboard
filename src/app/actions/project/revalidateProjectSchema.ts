// Server Action para forzar la reintrospección del esquema manualmente
import prisma from "@/lib/db/prisma";
import CreateDbSchema from "./createDbSchema";

export async function revalidateProjectSchema(projectId: string): Promise<{ success: boolean; error?: string; lastIntrospectionAt?: string }> {
  if (!projectId) return { success: false, error: "Missing projectId" };
  try {
    const dbSchema = await CreateDbSchema(projectId);
    const now = new Date();
    await prisma.project.update({
      where: { id: projectId },
      data: { dbSchema, lastIntrospectionAt: now }
    });
    return { success: true, lastIntrospectionAt: now.toISOString() };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
