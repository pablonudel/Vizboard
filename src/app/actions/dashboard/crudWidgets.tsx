import prisma from "@/lib/db/prisma";
import type { Prisma } from "@prisma/client";


export async function createWidget(data: Prisma.WidgetCreateInput | Prisma.WidgetUncheckedCreateInput) {
  try {
    return await prisma.widget.create({ data });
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