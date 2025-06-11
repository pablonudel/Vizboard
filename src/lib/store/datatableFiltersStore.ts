// src/lib/store/datatableFiltersStore.ts
import { create } from 'zustand';

interface DataTableFiltersStore {
  filters: {
    [widgetId: string]: {
      [tableName: string]: {
        [columnName: string]: unknown
      }
    }
  };
  setFilter: (widgetId: string, tableName: string, columnName: string, value: unknown) => void;
  clearFilters: (widgetId: string) => void;
}

export const useDataTableFiltersStore = create<DataTableFiltersStore>((set) => ({
  filters: {},
  setFilter: (widgetId, tableName, columnName, value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [widgetId]: {
          ...(state.filters[widgetId] || {}),
          [tableName]: {
            ...(state.filters[widgetId]?.[tableName] || {}),
            [columnName]: value,
          },
        },
      },
    })),
  clearFilters: (widgetId) =>
    set((state) => {
      const newFilters = { ...state.filters };
      delete newFilters[widgetId];
      return { filters: newFilters };
    }),
}));