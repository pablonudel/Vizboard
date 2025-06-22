"use server";

import { deleteWidget } from "./crudWidgets";

export async function deleteWidgetAction(widgetId: string) {
  try {
    await deleteWidget(widgetId);
    return { success: true };
  } catch (error) {
    console.error("Error deleting widget:", error);
    return { success: false, error: "Failed to delete widget" };
  }
}
