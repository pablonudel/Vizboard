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
};

export const useProjectDraftStore = create<ProjectDraftStore>((set, get) => ({
  draft: { 
    title: "", 
    description: "", 
    isPublic: false, 
    connections: []
  },

  setDraft: (draft) => set((state) => ({ 
    draft: { ...state.draft, ...draft } 
  })),

  loadProject: (project) => {
    const connections = project.connections?.map(conn => ({
      id: conn.id || uuidv4(),
      title: conn.title,
      host: conn.host,
      port: conn.port,
      database: conn.database,
      user: conn.user,
      password: conn.password,
      status: conn.status || (conn.isExisting ? "valid" as const : "pending" as const),
      isExisting: conn.isExisting || false,
    })) || [];

    set({
      draft: {
        title: project.title,
        description: project.description || "",
        isPublic: project.isPublic || false,
        connections,
      },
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
  
      // ✅ SIMPLIFICAR: Solo detectar cambios críticos
      const updatedConnection = { ...currentConnection, ...conn };
      
      const hasChanges = 
        currentConnection.host !== updatedConnection.host ||
        currentConnection.database !== updatedConnection.database ||
        currentConnection.user !== updatedConnection.user ||
        currentConnection.port !== updatedConnection.port ||
        (conn.password && conn.password !== "KEEP_CURRENT_PASSWORD" && conn.password !== currentConnection.password);

      return {
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id ? { 
              ...c, 
              ...conn,
              // ✅ SOLO cambiar status si hay cambios reales
              status: hasChanges ? "pending" : c.status,
              error: hasChanges ? undefined : c.error,
            } : c
          ),
        },
      };
    });

    // ✅ REVALIDAR solo si hay cambios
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
          // ✅ NUEVO: Enviar ID si es conexión existente para persistir resultado
          connectionId: conn.isExisting ? conn.id : undefined,
          useExistingPassword: conn.isExisting && conn.password === "KEEP_CURRENT_PASSWORD" // ✅ AGREGAR ESTA LÍNEA
        }),
        headers: { "Content-Type": "application/json" },
      });
      
      const result = await res.json();
      const isValid = result.success;
      const error = isValid ? undefined : result.error;

      // ✅ FORZAR NUEVA REFERENCIA DEL ARRAY
      set((state) => ({
        draft: {
          ...state.draft,
          connections: [...state.draft.connections.map((c) =>
            c.id === id
              ? { ...c, status: isValid ? "valid" : "invalid", error }
              : c
          )],
        },
      }));
      
      return isValid;
    } catch (error) {
      console.error('🔧 Network error during validation:', error);
      
      // ✅ FORZAR NUEVA REFERENCIA DEL ARRAY
      set((state) => ({
        draft: {
          ...state.draft,
          connections: [...state.draft.connections.map((c) =>
            c.id === id
              ? { ...c, status: "invalid", error: "Network error" }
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
}));