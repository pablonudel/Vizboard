import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";

// Simple in-memory cache for connection validations
const validationCache = new Map<string, { result: boolean; timestamp: number; error?: string }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Function to create cache key based on connection data
const createCacheKey = (conn: Omit<ConnectionDraft, "id" | "status" | "error">) => {
  return `${conn.host}:${conn.port}:${conn.database}:${conn.user}:${conn.password}`;
};

// Function to clean expired entries from the cache
const cleanExpiredCache = () => {
  const now = Date.now();
  for (const [key, value] of validationCache.entries()) {
    if (now - value.timestamp >= CACHE_DURATION) {
      validationCache.delete(key);
    }
  }
};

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
    }>;
  }) => void;
  addConnection: (conn: Omit<ConnectionDraft, "id" | "status">) => string;
  updateConnection: (id: string, conn: Partial<ConnectionDraft>) => void;
  removeConnection: (id: string) => void;
  validateConnection: (id: string) => Promise<boolean>;
  removeInvalidConnection: (id: string) => void;
  clearValidationCache: () => void;
  clearDraft: () => void;
  editingConnectionId: string | null;
  setEditingConnectionId: (id: string | null) => void;
};

export const useProjectDraftStore = create<ProjectDraftStore>((set, get) => ({
  draft: { title: "", description: "", isPublic: false, connections: [] },
  setDraft: (draft) => set((state) => ({ draft: { ...state.draft, ...draft } })),
  loadProject: (project) => {
    const connections = project.connections?.map(conn => ({
      id: conn.id || uuidv4(),
      title: conn.title,
      host: conn.host,
      port: conn.port,
      database: conn.database,
      user: conn.user,
      password: conn.password,
      status: "pending" as const, // Change to pending to re-validate
    })) || [];

    set({
      draft: {
        title: project.title,
        description: project.description || "",
        isPublic: project.isPublic || false,
        connections,
      },
    });

    // Validate all connections automatically
    connections.forEach(conn => {
      get().validateConnection(conn.id);
    });
  },
  addConnection: (conn: Omit<ConnectionDraft, "id" | "status">) => {
    const id = uuidv4();
    set((state) => ({
      draft: {
        ...state.draft,
        connections: [
          ...state.draft.connections,
          { ...conn, id, status: "pending" },
        ],
      },
    }));
    return id;
  },
  updateConnection: (id, conn) =>
    set((state) => ({
      draft: {
        ...state.draft,
        connections: state.draft.connections.map((c) =>
          c.id === id ? { 
            ...c, 
            ...conn,
            // Reset status to pending when updating the connection to force re-validation
            status: "pending" as const,
            error: undefined,
          } : c
        ),
      },
    })),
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

    // Clean expired entries from the cache
    cleanExpiredCache();

    // Create cache key based on connection data
    const cacheKey = createCacheKey(conn);
    const cached = validationCache.get(cacheKey);

    // Check if we have a valid cached result
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      // Update state with cached result
      set((state) => ({
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: cached.result ? "valid" : "invalid",
                  error: cached.error,
                }
              : c
          ),
        },
      }));
      return cached.result;
    }

    // If no valid cache, perform validation
    try {
      const res = await fetch("/api/testdbconnection", {
        method: "POST",
        body: JSON.stringify({
          host: conn.host,
          port: conn.port,
          database: conn.database,
          user: conn.user,
          password: conn.password,
        }),
        headers: { "Content-Type": "application/json" },
      });
      const result = await res.json();
      const isValid = result.success;
      const error = isValid ? undefined : result.error;

      // Save to cache
      validationCache.set(cacheKey, {
        result: isValid,
        timestamp: Date.now(),
        error 
      });

      // Update state
      set((state) => ({
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: isValid ? "valid" : "invalid",
                  error,
                }
              : c
          ),
        },
      }));
      return isValid;
    } catch {
      const error = "Network error";

      // Save error to cache (for shorter time)
      validationCache.set(cacheKey, {
        result: false,
        timestamp: Date.now(),
        error 
      });
      
      set((state) => ({
        draft: {
          ...state.draft,
          connections: state.draft.connections.map((c) =>
            c.id === id
              ? { ...c, status: "invalid", error }
              : c
          ),
        },
      }));
      return false;
    }
  },
  removeInvalidConnection: (id) =>
    set((state) => ({
      draft: {
        ...state.draft,
        connections: state.draft.connections.filter((c) => c.id !== id),
      },
    })),
  clearValidationCache: () => {
    // Clear all validation cache
    // Useful if you want to force re-validation of all connections
    validationCache.clear();
  },
  clearDraft: () => {
    // Clear cache when clearing the draft
    validationCache.clear();
    set({
      draft: { title: "", description: "", isPublic: false, connections: [] },
    });
  },
  editingConnectionId: null,
  setEditingConnectionId: (id) => set({ editingConnectionId: id }),
}));