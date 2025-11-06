import type { ConfigData } from "@/types/dashboard/shared"

export type IntegratedConfig = ConfigData & {
	connectionIds: string[]
	table: string
}

export function normalizeIntegratedConfig(
	cfg: unknown
): IntegratedConfig | null {
	if (!cfg || typeof cfg !== "object") return null
	const c = cfg as Record<string, unknown>
	if (!Array.isArray(c.connectionIds)) return null
	const connectionIds = c.connectionIds.map((id) => String(id))
	const tableVal =
		typeof c.table === "string"
			? String(c.table)
			: Array.isArray(c.tables) && c.tables.length
			? String(c.tables[0])
			: ""
	// Build a conservative config object containing common ConfigData fields
	const out: Record<string, unknown> = { ...c, connectionIds, table: tableVal }
	return out as IntegratedConfig
}
