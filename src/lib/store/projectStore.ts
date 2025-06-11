import { create } from 'zustand';

interface ProjectUIState {
  selectedWidgetId: string | null;
  setSelectedWidgetId: (id: string | null) => void;
  // ...otros estados de UI
}

export const useProjectUIStore = create<ProjectUIState>((set) => ({
  selectedWidgetId: null,
  setSelectedWidgetId: (id) => set({ selectedWidgetId: id }),
}));
// No export of useProjectData here. Project data should be accessed via ProjectDataProvider context only.