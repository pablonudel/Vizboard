"use server";
import { UpsertWidget } from "./crudWidgets";

export async function upsertWidgetAction(data: unknown, widgetId?: string) {
  return await UpsertWidget(data, widgetId);
}
