import prisma from "@/lib/db/prisma";
import type { Prisma } from "@prisma/client";


export async function createWidget(data: Prisma.WidgetCreateInput | Prisma.WidgetUncheckedCreateInput) {
  try {
    // If no order is specified, get the highest order for this project and add 1
    // Eliminado: lógica de order
    // if (!('order' in data) || data.order === undefined || data.order === 0) {
    //   const projectId = 'projectId' in data ? data.projectId : data.project?.connect?.id;
    //   if (projectId) {
    //     const lastWidget = await prisma.widget.findFirst({
    //       where: { projectId: projectId as string },
    //       orderBy: { order: 'desc' }
    //     });
    //     const newOrder = (lastWidget?.order || 0) + 1;
    //     data = { ...data, order: newOrder };
    //   }
    // }
    // Ahora el orden lo maneja orderedWidgetIds en Project
    // Crear el widget
    const widget = await prisma.widget.create({ data });
    // Agregar el id del widget al final del array orderedWidgetIds del proyecto
    await prisma.project.update({
      where: { id: widget.projectId },
      data: {
        orderedWidgetIds: {
          push: widget.id
        }
      }
    });
    return widget;
  } catch (error) {
    console.error("Error creating widget:", error);
    throw error;
  }
}

export async function updateWidget(data: Prisma.WidgetUpdateInput, widgetId: string) {
  try {
    return await prisma.widget.update({
      where: { id: widgetId },
      data,
    });
  } catch (error) {
    console.error("Error updating widget:", error);
    throw error;
  }
}

export async function UpsertWidget(
  data: unknown,
  widgetId?: string
) {
  if (widgetId) {
    return await updateWidget(data as Prisma.WidgetUpdateInput, widgetId);
  } else {
    return await createWidget(data as Prisma.WidgetCreateInput);
  }
}

export async function getWidgetById(widgetId: string) {
  try {
    return await prisma.widget.findUnique({
      where: { id: widgetId },
    });
  } catch (error) {
    console.error("Error fetching widget by ID:", error);
    throw error;
  }
}
export async function deleteWidget(widgetId: string) {
  try {
    // Obtener el widget para saber el projectId
    const widget = await prisma.widget.findUnique({
      where: { id: widgetId },
      select: { projectId: true }
    });
    if (!widget) throw new Error("Widget not found");
    // Eliminar el widget
    await prisma.widget.delete({
      where: { id: widgetId },
    });
    // Quitar el id del widget del array orderedWidgetIds del proyecto
    await prisma.project.update({
      where: { id: widget.projectId },
      data: {
        orderedWidgetIds: {
          set: (await prisma.project.findUnique({
            where: { id: widget.projectId },
            select: { orderedWidgetIds: true }
          }))?.orderedWidgetIds.filter((id) => id !== widgetId) || []
        }
      }
    });
    return true;
  } catch (error) {
    console.error("Error deleting widget:", error);
    throw error;
  }
}
