import prisma from "@/lib/db/prisma"
import extractWidgetTypeInfo from "@/lib/extractWidgetTypeInfo"
import type { Prisma } from "@prisma/client"

export async function createWidget(
	data: Prisma.WidgetCreateInput | Prisma.WidgetUncheckedCreateInput
) {
	try {
		// Normalize type and subtype before creating the widget
		const { type, subtype } = extractWidgetTypeInfo(
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			data as { type: string; subtype?: string; configs?: any }
		)
		const dataToSave = { ...data, type, subtype }
		// Create widget
		const widget = await prisma.widget.create({ data: dataToSave })
		// Add the widget ID to project's orderedWidgetIds array
		await prisma.project.update({
			where: { id: widget.projectId },
			data: {
				orderedWidgetIds: {
					push: widget.id,
				},
			},
		})
		return widget
	} catch (error) {
		console.error("Error creating widget:", error)
		throw error
	}
}

export async function updateWidget(
	data: Prisma.WidgetUpdateInput,
	widgetId: string
) {
	try {
		// Normalize type and subtype before updating the widget
		const { type, subtype } = extractWidgetTypeInfo(
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			data as { type: string; subtype?: string; configs?: any }
		)
		let updateData = { ...data, type, subtype }
		if (data && typeof data === "object" && "configs" in data) {
			// replace configs instead of merging
			updateData = {
				...data,
				type,
				subtype,
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				configs: (data as any).configs,
			}
		}
		return await prisma.widget.update({
			where: { id: widgetId },
			data: updateData,
		})
	} catch (error) {
		console.error("Error updating widget:", error)
		throw error
	}
}

export async function UpsertWidget(data: unknown, widgetId?: string) {
	if (widgetId) {
		return await updateWidget(data as Prisma.WidgetUpdateInput, widgetId)
	} else {
		return await createWidget(data as Prisma.WidgetCreateInput)
	}
}

export async function getWidgetById(widgetId: string) {
	try {
		return await prisma.widget.findUnique({
			where: { id: widgetId },
		})
	} catch (error) {
		console.error("Error fetching widget by ID:", error)
		throw error
	}
}
export async function deleteWidget(widgetId: string) {
	try {
		// Get the widget to know the projectId
		const widget = await prisma.widget.findUnique({
			where: { id: widgetId },
			select: { projectId: true },
		})
		if (!widget) throw new Error("Widget not found")
		// Delete the widget
		await prisma.widget.delete({
			where: { id: widgetId },
		})
		// Remove the widget ID from project's orderedWidgetIds array
		await prisma.project.update({
			where: { id: widget.projectId },
			data: {
				orderedWidgetIds: {
					set:
						(
							await prisma.project.findUnique({
								where: { id: widget.projectId },
								select: { orderedWidgetIds: true },
							})
						)?.orderedWidgetIds.filter((id) => id !== widgetId) || [],
				},
			},
		})
		return true
	} catch (error) {
		console.error("Error deleting widget:", error)
		throw error
	}
}
