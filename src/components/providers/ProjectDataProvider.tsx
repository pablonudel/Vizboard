"use client"

import {
	normalizeConnection,
	normalizeWidget,
	schemaToTablesMap,
} from "@/lib/adapters/prisma"
import { WIDGET_SWR_CONFIG } from "@/lib/swrConfig"
import type { ProjectData } from "@/types/dashboard/shared"
import { useSession } from "next-auth/react"
import { createContext, ReactNode, useContext } from "react"
import useSWR from "swr"

interface ProjectDataProviderProps {
	initialProjectData: ProjectData
	children: ReactNode
}

const ProjectDataContext = createContext<ProjectData | null>(null)

export function ProjectDataProvider({
	initialProjectData,
	children,
}: ProjectDataProviderProps) {
	const projectId = initialProjectData?.id
	const { data: session } = useSession()

	function normalizeProjectData(raw: unknown): ProjectData | undefined {
		if (!raw) return undefined
		const rawRec = raw as Record<string, unknown>
		const connsSource = rawRec.connections ?? rawRec.databases
		const connections = Array.isArray(connsSource)
			? connsSource.map((c) => normalizeConnection(c))
			: []

		// schemas may come as a single introspection for a single connection
		const schemas: {
			[connectionId: string]: {
				[tableName: string]: import("@/types/dashboard/shared").TableSchema
			}
		} = {}
		if (rawRec.schemas && typeof rawRec.schemas === "object") {
			// assume already in map form: connectionId -> tables
			Object.assign(schemas, rawRec.schemas as Record<string, unknown>)
		} else if (rawRec.schema && connections && connections.length > 0) {
			schemas[connections[0].id] = schemaToTablesMap(rawRec.schema)
		}

		const widgetsSource = rawRec.widgets
		const widgets = Array.isArray(widgetsSource)
			? widgetsSource.map((w) => {
					const nw = normalizeWidget(w)
					// Ensure fields have conservative defaults matching app types
					return {
						...nw,
						description: nw.description ?? null,
						subtype: nw.subtype ?? null,
						configs:
							nw.configs && typeof nw.configs === "object"
								? (nw.configs as typeof nw.configs)
								: ({} as typeof nw.configs),
						projectId: nw.projectId || String(rawRec.id ?? ""),
						createdAt: nw.createdAt ? new Date(nw.createdAt) : new Date(),
						updatedAt: nw.updatedAt ? new Date(nw.updatedAt) : new Date(),
					}
			  })
			: []

		// Build a lightweight ProjectData-shaped object to reduce downstream type pain
		const projectShape: ProjectData = {
			id: String(rawRec.id ?? ""),
			userId: String(rawRec.userId ?? rawRec.ownerId ?? ""),
			title: String(rawRec.title ?? ""),
			description: (rawRec.description as string) ?? undefined,
			isPublic: Boolean(rawRec.isPublic),
			idPublic: (rawRec.idPublic as string) ?? null,
			createdAt: rawRec.createdAt
				? new Date(rawRec.createdAt as string)
				: undefined,
			updatedAt: rawRec.updatedAt
				? new Date(rawRec.updatedAt as string)
				: undefined,
			connections,
			schemas,
			widgets,
			lastIntrospectionAt: rawRec.lastIntrospectionAt
				? new Date(rawRec.lastIntrospectionAt as string)
				: undefined,
			orderedWidgetIds: (rawRec.orderedWidgetIds as string[]) ?? [],
		}

		return projectShape
	}
	// Solo usar SWR si hay sesión, si no, solo fallbackData
	const swrKey =
		projectId && session?.user?.id
			? `/api/projects/${projectId}/dashboard`
			: null
	const { data: swrData } = useSWR(
		swrKey,
		async (url) => {
			const res = await fetch(url)
			if (!res.ok) throw new Error("Failed to fetch project dashboard")
			const json = await res.json()
			// normalize server response into app ProjectData shape
			const merged = {
				...json.project,
				schemas: json.schemas,
				connections: json.connections,
				widgets: json.widgets,
				schema: json.schema,
			}
			return normalizeProjectData(merged)
		},
		{
			...WIDGET_SWR_CONFIG,
			// ProjectDataProvider specific overrides
			fallbackData:
				normalizeProjectData(initialProjectData) || initialProjectData,
			revalidateOnFocus: true,
			refreshInterval: 120000,
		}
	)
	const value =
		swrData || normalizeProjectData(initialProjectData) || initialProjectData
	return (
		<ProjectDataContext.Provider value={value}>
			{children}
		</ProjectDataContext.Provider>
	)
}

export function useProjectData(): ProjectData {
	const ctx = useContext(ProjectDataContext)
	if (!ctx)
		throw new Error("useProjectData must be used within ProjectDataProvider")
	return ctx
}
