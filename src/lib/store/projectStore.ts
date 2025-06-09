import { DatabaseSchema } from '@/types/project';
import { Widget } from '@prisma/client';
import { create } from 'zustand';

// Define la interfaz para el estado del proyecto
interface ProjectDataStore {
  projectData: {
    id: string | undefined;
    userId: string;
    title: string;
    description: string | null;
    dbSchema: DatabaseSchema;
    lastIntrospectionAt: Date | null;
    updatedAt: Date;
    isPublic: boolean;
    widgets: Widget[] | []; // Considera tipar esto más específicamente si sabes la estructura
  } | null; // El estado inicial podría ser null o un objeto vacío con valores undefined

  setProjectData: (data: ProjectDataStore['projectData']) => void;
  addOrUpdateWidget: (widget: Widget) => void;
}

// Crea tu store
export const useProjectStore = create<ProjectDataStore>((set) => ({
  projectData: null, // Estado inicial
  setProjectData: (data) => set({ projectData: data }),
  addOrUpdateWidget: (widget) =>
    set((state) => {
      if (!state.projectData) return state;
      const widgets = state.projectData.widgets ?? [];
      const idx = widgets.findIndex((w) => w.id === widget.id);
      let newWidgets;
      if (idx !== -1) {
        newWidgets = [...widgets];
        newWidgets[idx] = widget;
      } else {
        newWidgets = [...widgets, widget];
      }
      return {
        projectData: {
          ...state.projectData,
          widgets: newWidgets,
        },
      };
    }),
}));