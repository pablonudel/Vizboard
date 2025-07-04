import { v4 as uuidv4 } from "uuid"
import { create } from "zustand"

export type ConnectionDraft = {
	id: string
	title: string
	host: string
	port: number
	database: string
	user: string
	password: string
	status: "pending" | "valid" | "invalid"
	error?: string
	isExisting?: boolean
}

export type ProjectDraft = {
	title: string
	description?: string
	isPublic?: boolean
	connections: ConnectionDraft[]
}

type ProjectDraftStore = {
	draft: ProjectDraft
	setDraft: (draft: Partial<ProjectDraft>) => void
	loadProject: (project: {
		title: string
		description?: string | null
		isPublic?: boolean
		connections?: Array<{
			id?: string
			title: string
			host: string
			port: number
			database: string
			user: string
			password: string
			isExisting?: boolean
			status?: "pending" | "valid" | "invalid"
		}>
	}) => void
	addConnection: (conn: Omit<ConnectionDraft, "id" | "status">) => string
	updateConnection: (id: string, conn: Partial<ConnectionDraft>) => void
	removeConnection: (id: string) => void
	validateConnection: (id: string) => Promise<boolean>
	clearDraft: () => void
	editingConnectionId: string | null
	setEditingConnectionId: (id: string | null) => void
	// Restores the draft of an edited connection to its original state before editing
	restoreConnectionDraft: (id: string) => void
	// Immutable backup of original connections only for existing connections
	originalConnections: Record<string, ConnectionDraft>

	// Returns only valid connections from the current draft
	getValidConnections: () => ConnectionDraft[]
}

export const useProjectDraftStore = create<ProjectDraftStore>((set, get) => ({
	draft: {
		title: "",
		description: "",
		isPublic: false,
		connections: [],
	},
	originalConnections: {},

	/**
	 * Update the project draft with new values (partial update).
	 */
	setDraft: (draft) =>
		set((state) => ({
			draft: { ...state.draft, ...draft },
		})),

	/**
	 * Load a project into the draft, mapping connections and backing up originals.
	 */
	loadProject: (project) => {
		const connections =
			project.connections?.map((conn) => {
				let status: "pending" | "valid" | "invalid"
				if (typeof conn.status === "string") {
					status = conn.status as "pending" | "valid" | "invalid"
				} else {
					const isValid = (conn as Record<string, unknown>)["isValid"]
					if (typeof isValid === "boolean") {
						status = isValid ? "valid" : "invalid"
					} else if (conn.isExisting || conn.id) {
						status = "valid"
					} else {
						status = "pending"
					}
				}
				return {
					id: conn.id || uuidv4(),
					title: conn.title,
					host: conn.host,
					port: conn.port,
					database: conn.database,
					user: conn.user,
					password: conn.isExisting ? "KEEP_CURRENT_PASSWORD" : "",
					status,
					isExisting: conn.isExisting || false,
				}
			}) || []

		// Backup original connections ONLY here
		const originalConnections: Record<string, ConnectionDraft> = {}
		connections.forEach((c) => {
			if (c.isExisting && c.id) {
				originalConnections[c.id] = { ...c }
			}
		})

		set({
			draft: {
				title: project.title,
				description: project.description || "",
				isPublic: project.isPublic || false,
				connections,
			},
			originalConnections,
		})
	},

	/**
	 * Add a new connection to the draft. Returns the new connection's ID.
	 */
	addConnection: (conn) => {
		const id = uuidv4()
		set((state) => ({
			draft: {
				...state.draft,
				connections: [
					...state.draft.connections,
					{
						...conn,
						id,
						status: "pending",
						isExisting: conn.isExisting || false,
					},
				],
			},
		}))
		return id
	},

	// update only draft conns
	/**
	 * Update a connection in the draft by its ID. Triggers validation if changed.
	 */
	updateConnection: (id, conn) => {
		set((state) => {
			const currentConnection = state.draft.connections.find((c) => c.id === id)
			if (!currentConnection) return state

			const newPassword =
				conn.password !== undefined ? conn.password : currentConnection.password

			const updatedConnection = {
				...currentConnection,
				...conn,
				password: newPassword,
				status: conn.status || currentConnection.status,
				error: conn.error !== undefined ? conn.error : currentConnection.error,
			}

			const hasChanges =
				currentConnection.host !== updatedConnection.host ||
				currentConnection.database !== updatedConnection.database ||
				currentConnection.user !== updatedConnection.user ||
				currentConnection.port !== updatedConnection.port ||
				newPassword !== currentConnection.password

			return {
				draft: {
					...state.draft,
					connections: state.draft.connections.map((c) =>
						c.id === id
							? {
									...updatedConnection,
									status: hasChanges ? "pending" : updatedConnection.status,
									error: hasChanges ? undefined : updatedConnection.error,
							  }
							: c
					),
				},
			}
		})

		// Revalidate only if there are changes
		const state = get()
		const updatedConnection = state.draft.connections.find((c) => c.id === id)
		if (updatedConnection?.status === "pending") {
			setTimeout(() => {
				get().validateConnection(id)
			}, 100)
		}
	},

	/**
	 * Remove a connection from the draft by its ID.
	 */
	removeConnection: (id) =>
		set((state) => ({
			draft: {
				...state.draft,
				connections: state.draft.connections.filter((c) => c.id !== id),
			},
		})),

	/**
	 * Validate a connection by its ID using the API. Updates status and error.
	 */
	validateConnection: async (id) => {
		const conn = get().draft.connections.find((c) => c.id === id)
		if (!conn) return false

		try {
			const res = await fetch("/api/testdbconnection", {
				method: "POST",
				body: JSON.stringify({
					host: conn.host,
					port: conn.port,
					database: conn.database,
					user: conn.user,
					password: conn.password,
					connectionId: conn.isExisting ? conn.id : undefined,
					useExistingPassword:
						conn.isExisting && conn.password === "KEEP_CURRENT_PASSWORD",
					persistResult: false,
				}),
				headers: { "Content-Type": "application/json" },
			})
			const result = await res.json()
			const isValid = result.success
			const error = isValid ? undefined : result.error

			set((state) => {
				const updatedConnections = state.draft.connections.map((c) =>
					c.id === id
						? {
								...c,
								status: (isValid ? "valid" : "invalid") as "valid" | "invalid",
								error,
						  }
						: c
				)
				return {
					draft: {
						...state.draft,
						connections: [...updatedConnections],
					},
					originalConnections: state.originalConnections,
				}
			})
			return isValid
		} catch (error) {
			console.error("Network error during validation:", error)

			const status = "invalid" as const

			set((state) => ({
				draft: {
					...state.draft,
					connections: [
						...state.draft.connections.map((c) =>
							c.id === id ? { ...c, status: status, error: "Network error" } : c
						),
					],
				},
			}))

			return false
		}
	},

	/**
	 * Clear the entire project draft to its initial state.
	 */
	clearDraft: () => {
		set({
			draft: {
				title: "",
				description: "",
				isPublic: false,
				connections: [],
			},
		})
	},

	editingConnectionId: null,
	/**
	 * Set the ID of the connection currently being edited.
	 */
	setEditingConnectionId: (id) => set({ editingConnectionId: id }),

	// Restores the draft of an edited connection to its original state before editing
	/**
	 * Restore a connection draft to its original state (before editing).
	 */
	restoreConnectionDraft: (id: string) => {
		set((state) => {
			const backup = state.originalConnections?.[id]
			if (!backup) return state
			return {
				draft: {
					...state.draft,
					connections: state.draft.connections.map((c) =>
						c.id === id ? { ...backup } : c
					),
				},
			}
		})
	},

	// Returns only valid connections from the current draft
	/**
	 * Get all valid connections from the current draft.
	 */
	getValidConnections: () => {
		return get().draft.connections.filter((c) => c.status === "valid")
	},
}))
