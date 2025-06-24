"use server";
import prisma from "@/lib/db/prisma";

export async function updateWidgetOrder(projectId: string, newOrder: string[]) {
  try {
    await prisma.project.update({
      where: { id: projectId },
      data: {
        orderedWidgetIds: { set: newOrder }
      }
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating widget order:", error);
    return { success: false, error: "Failed to update widget order" };
  }
}
