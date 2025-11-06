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

	// Handle already normalized connections (they have 'name' instead of 'title')
	const title = (d["name"] ?? d["title"] ?? "") as string
	const isValid = Boolean(d["isValid"])
	const last = d["lastIntrospectionAt"]

	// If already normalized (has 'type' and 'status' fields), return as-is with minor cleanup
	if (d["status"] && typeof d["type"] === "string") {
		return {
			id,
			name: title || `Connection ${id.slice(0, 8)}`,
			type: String(d["type"]) as Connection["type"],
			status: d["status"] as Connection["status"],
			lastIntrospectionAt: last ? new Date(String(last)) : undefined,
			isDefault: Boolean(d["isDefault"]),
			hasSchema: Boolean(d["hasSchema"]) || false,
		}
	}

	// Otherwise normalize from Prisma format
	return {
		id,
		// Use title if available, otherwise fallback to a formatted ID or "Unnamed Connection"
		name: title || `Connection ${id.slice(0, 8)}`,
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
		// Prisma often stores nullable description as string | null
		description: (x["description"] ?? null) as string | null,
		type: String(x["type"] ?? ""),
		// ensure subtype is explicit null when absent
		subtype: (x["subtype"] ?? null) as string | null,
		// ensure configs is an object (not null)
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
