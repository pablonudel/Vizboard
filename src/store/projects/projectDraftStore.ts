import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";

export type ConnectionDraft = {
  id: string;
  title: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  status: "pending" | "valid" | "invalid";
  error?: string;
  isExisting?: boolean;
};

export type ProjectDraft = {
  title: string;
  description?: string;
  isPublic?: boolean;
  connections: ConnectionDraft[];
};

type ProjectDraftStore = {
  draft: ProjectDraft;
  setDraft: (draft: Partial<ProjectDraft>) => void;
  loadProject: (project: {
    title: string;
    description?: string | null;
    isPublic?: boolean;
    connections?: Array<{
      id?: string;
      title: string;
      host: string;
      port: number;
      database: string;
      user: string;
      password: string;
      isExisting?: boolean;
      status?: "pending" | "valid" | "invalid";
    }>;
  }) => void;
  addConnection: (conn: Omit<ConnectionDraft, "id" | "status">) => string;
  updateConnection: (id: string, conn: Partial<ConnectionDraft>) => void;
  removeConnection: (id: string) => void;
  validateConnection: (id: string) => Promise<boolean>;
  clearDraft: () => void;
  editingConnectionId: string | null;
  setEditingConnectionId: (id: string | null) => void;
  /**
   * Restaura el draft de una conexión editada a su estado original (antes de editar)
   * Solo tiene efecto si la conexión es existente (isExisting)
   */
  restoreConnectionDraft: (id: string) => void;
  /**
   * Backup inmutable de conexiones originales (solo para conexiones existentes)
   */
  originalConnections: Record<string, ConnectionDraft>;

  /**
   * Devuelve solo las conexiones válidas del draft actual
   */
  getValidConnections: () => ConnectionDraft[];
};

export const useProjectDraftStore = create<ProjectDraftStore>((set, get) => ({
  draft: { 
    title: "", 
    description: "", 
    isPublic: false, 
    connections: []
  },
  originalConnections: {},

  setDraft: (draft) => set((state) => ({ 
    draft: { ...state.draft, ...draft } 
  })),

  loadProject: (project) => {
    const connections = project.connections?.map(conn => {
      let status: "pending" | "valid" | "invalid";
      if (typeof conn.status === "string") {
        status = conn.status as "pending" | "valid" | "invalid";
      } else {
        const isValid = (conn as Record<string, unknown>)["isValid"];
        if (typeof isValid === "boolean") {
          status = isValid ? "valid" : "invalid";
        } else if (conn.isExisting || conn.id) {
          status = "valid";
        } else {
          status = "pending";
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
      };
    }) || [];

    // Backup original connections
    const originalConnections: Record<string, ConnectionDraft> = {};
    connections.forEach((c) => {
      if (c.isExisting && c.id) {
        originalConnections[c.id] = { ...c };
      }
    });

    set({
      draft: {
        title: project.title,
        description: project.description || "",
        isPublic: project.isPublic || false,
        connections,
      },
      originalConnections,
    });
  },

  addConnection: (conn) => {
    const id = uuidv4();
    set((state) => ({
      draft: {
        ...state.draft,
        connections: [
          ...state.draft.connections,
          { 
            ...conn, 
            id, 
            status: "pending",
            isExisting: conn.isExisting || false
          },
        ],
      },
    }));
    return id;
  },

  updateConnection: (id, conn) => {
    set((state) => {
      const currentConnection = state.draft.connections.find(c => c.id === id);
      if (!currentConnection) return state;

      // Si el usuario cambió el password, sobrescribir el valor
      const newPassword = conn.password !== undefined ? conn.password : currentConnection.password;

      // Sobrescribir SIEMPRE todos los campos del draft con los valores recibidos (o mantener los actuales si no vienen)
      const updatedConnection = {
        ...currentConnection,
        ...conn,
        password: newPassword,
        status: conn.status || currentConnection.status,
        error: conn.error !== undefined ? conn.error : currentConnection.error,
      };

      // Detectar cambios críticos
      const hasChanges =
        currentConnection.host !== updatedConnection.host ||
        currentConnection.database !== updatedConnection.database ||
        currentConnection.user !== updatedConnection.user ||
        currentConnection.port !== updatedConnection.port ||
        newPassword !== currentConnection.password;

      return {
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id ? {
              ...updatedConnection,
              status: hasChanges ? "pending" : updatedConnection.status,
              error: hasChanges ? undefined : updatedConnection.error,
            } : c
          ),
        },
      };
    });

    // REVALIDAR solo si hay cambios
    const state = get();
    const updatedConnection = state.draft.connections.find(c => c.id === id);
    if (updatedConnection?.status === "pending") {
      setTimeout(() => {
        get().validateConnection(id);
      }, 100);
    }
  },

  removeConnection: (id) =>
    set((state) => ({
      draft: {
        ...state.draft,
        connections: state.draft.connections.filter((c) => c.id !== id),
      },
    })),
    
  validateConnection: async (id) => {
    const conn = get().draft.connections.find((c) => c.id === id);
    if (!conn) return false;

    // ✅ NUEVO: Validación real con persistencia en DB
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
          useExistingPassword: conn.isExisting && conn.password === "KEEP_CURRENT_PASSWORD",
          persistResult: false, // Nunca persistir desde el draft
        }),
        headers: { "Content-Type": "application/json" },
      });
      
      const result = await res.json();
      const isValid = result.success;
      const error = isValid ? undefined : result.error;

      // ✅ FORZAR NUEVA REFERENCIA DEL ARRAY
      set((state) => {
        const updatedConnections = state.draft.connections.map((c) =>
          c.id === id
            ? { ...c, status: (isValid ? "valid" : "invalid") as "valid" | "invalid", error }
            : c
        );
        // Si la conexión es existente y válida, actualizar el backup original
        let newOriginalConnections = state.originalConnections;
        if (isValid && conn.isExisting && conn.id) {
          newOriginalConnections = {
            ...state.originalConnections,
            [conn.id]: {
              ...conn,
              status: "valid",
              error: undefined,
            },
          };
        }
        return {
          draft: {
            ...state.draft,
            connections: [...updatedConnections],
          },
          originalConnections: newOriginalConnections,
        };
      });
      
      return isValid;
    } catch (error) {
      console.error('🔧 Network error during validation:', error);
      
      const status = "invalid" as const;
      // ✅ FORZAR NUEVA REFERENCIA DEL ARRAY
      set((state) => ({
        draft: {
          ...state.draft,
          connections: [...state.draft.connections.map((c) =>
            c.id === id
              ? { ...c, status: status, error: "Network error" }
              : c
          )],
        },
      }));
      
      return false;
    }
  },

  clearDraft: () => {
    set({
      draft: { 
        title: "", 
        description: "", 
        isPublic: false, 
        connections: []
      },
    });
  },
  
  editingConnectionId: null,
  setEditingConnectionId: (id) => set({ editingConnectionId: id }),

  /**
   * Restaura el draft de una conexión editada a su estado original (antes de editar)
   * Solo tiene efecto si la conexión es existente (isExisting)
   */
  restoreConnectionDraft: (id: string) => {
    set((state) => {
      const backup = state.originalConnections?.[id];
      if (!backup) return state;
      return {
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id ? { ...backup } : c
          ),
        },
      };
    });
  },

  /**
   * Devuelve solo las conexiones válidas del draft actual
   */
  getValidConnections: () => {
    return get().draft.connections.filter((c) => c.status === "valid");
  },
}));