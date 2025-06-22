import { project } from '@/types/project';
import { create } from 'zustand';

// Types for projects with connections
// Using project but making some fields optional for store compatibility
type StoreProjectItem = Omit<project, 'dbAccess' | 'dbSchema'> & {
  // Make dbAccess and dbSchema optional since they might be undefined from API
  dbAccess?: project['dbAccess'];
  dbSchema?: project['dbSchema'];
  // Override some fields to make them optional for store flexibility
  validConnections?: number;
  hasValidatedConnections?: boolean;
};

interface ProjectsState {
  // State
  projects: StoreProjectItem[];
  isLoading: boolean;
  error: string | null;
  lastFetchUserId: string | null;

  // Actions
  setProjects: (projects: StoreProjectItem[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addProject: (project: StoreProjectItem) => void;
  updateProject: (projectId: string, updatedProject: Partial<StoreProjectItem>) => void;
  removeProject: (projectId: string) => void;
  clearProjects: () => void;
  setLastFetchUserId: (userId: string | null) => void;
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  // Initial state
  projects: [],
  isLoading: false,
  error: null,
  lastFetchUserId: null,

  // Actions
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

// Selector helpers to optimize re-renders
export const useProjectById = (projectId: string) =>
  useProjectsStore((state) => 
    state.projects.find((project) => project.id === projectId)
  );

export const useProjectsByUserId = (userId: string) =>
  useProjectsStore((state) => 
    state.projects.filter((project) => project.userId === userId)
  );
