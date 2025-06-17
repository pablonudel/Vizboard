// src/store/projectsStore.ts
import { create } from 'zustand';

// Tipos para los proyectos con conexiones
interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectWithConnections {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  hasValidConnections?: boolean | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: DbConnection[];
  totalConnections: number;
  validConnections?: number;
  hasValidatedConnections?: boolean;
  lastValidationDate?: Date;
}

interface ProjectsState {
  // Estado
  projects: ProjectWithConnections[];
  isLoading: boolean;
  error: string | null;
  lastFetchUserId: string | null;
  
  // Acciones
  setProjects: (projects: ProjectWithConnections[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addProject: (project: ProjectWithConnections) => void;
  updateProject: (projectId: string, updatedProject: Partial<ProjectWithConnections>) => void;
  removeProject: (projectId: string) => void;
  clearProjects: () => void;
  setLastFetchUserId: (userId: string | null) => void;
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  // Estado inicial
  projects: [],
  isLoading: false,
  error: null,
  lastFetchUserId: null,
  
  // Acciones
  setProjects: (projects) => 
    set({ projects, error: null }),
    
  setLoading: (isLoading) => 
    set({ isLoading }),
    
  setError: (error) => 
    set({ error, isLoading: false }),
    
  addProject: (project) => 
    set((state) => ({ 
      projects: [project, ...state.projects] 
    })),
    
  updateProject: (projectId, updatedProject) =>
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === projectId 
          ? { ...project, ...updatedProject }
          : project
      )
    })),
    
  removeProject: (projectId) =>
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== projectId)
    })),
    
  clearProjects: () => 
    set({ projects: [], error: null, lastFetchUserId: null }),
    
  setLastFetchUserId: (userId) =>
    set({ lastFetchUserId: userId }),
}));

// Selector helpers para optimizar re-renders
export const useProjectById = (projectId: string) =>
  useProjectsStore((state) => 
    state.projects.find((project) => project.id === projectId)
  );

export const useProjectsByUserId = (userId: string) =>
  useProjectsStore((state) => 
    state.projects.filter((project) => project.userId === userId)
  );
