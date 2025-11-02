import type {
	Connection,
	TableSchema,
	Widget,
	WidgetConfig,
} from "@/types/dashboard/shared"

type PrismaDbConnection = unknown
type PrismaWidget = unknown

export function normalizeConnection(db: PrismaDbConnection): Connection {
	const d = db as Record<string, unknown>
	const id = String(d["id"] ?? "")
	const title = (d["title"] ?? "") as string
	const isValid = Boolean(d["isValid"])
	const last = d["lastIntrospectionAt"]
	return {
		id,
		name: title,
		// default to 'unknown' when the Prisma model doesn't include a 'type' column
		type: String(d["type"] ?? "unknown") as Connection["type"],
		status: isValid ? "active" : "inactive",
		lastIntrospectionAt: last ? new Date(String(last)) : undefined,
		isDefault: Boolean(d["isDefault"]),
		hasSchema: Boolean(d["hasSchema"]) || false,
	}
}

export function normalizeWidget(w: PrismaWidget): Widget {
	const x = w as Record<string, unknown>
	return {
		id: String(x["id"] ?? ""),
		projectId: String(x["projectId"] ?? ""),
		title: (x["title"] ?? "") as string,
		description: (x["description"] ?? undefined) as string | undefined,
		type: String(x["type"] ?? ""),
		subtype: (x["subtype"] ?? undefined) as string | undefined,
		configs: (x["configs"] ?? {}) as WidgetConfig,
		createdAt: (x["createdAt"] as Date) ?? new Date(),
		updatedAt: (x["updatedAt"] as Date) ?? new Date(),
	}
}

export function schemaToTablesMap(schema: unknown): {
	[tableName: string]: TableSchema
} {
	if (!schema) return {}
	const maybe = schema as { tables?: unknown }
	if (maybe.tables && typeof maybe.tables === "object") {
		return maybe.tables as { [k: string]: TableSchema }
	}
	// Fallback: if the schema is already a map
	if (typeof schema === "object") {
		return schema as { [k: string]: TableSchema }
	}
	return {}
}
