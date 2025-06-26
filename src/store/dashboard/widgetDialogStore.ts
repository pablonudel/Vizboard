"use client";

import { SelectedItem } from '@/types/widgets';
import { Widget } from '@prisma/client';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type DialogMode = 'create' | 'edit';

interface WidgetDialogState {
  // Dialog state
  isDialogOpen: boolean;
  selectedItem: SelectedItem | null;
  mode: DialogMode;
  
  // Widget being edited
  editingWidget: Widget | null;
  editingWidgetId: string | null;
  
  // Fresh widget data from API
  freshWidgetData: Widget | null;
  
  // Actions
  openCreateDialog: (type: string, subtype?: string) => void;
  openEditDialog: (widget: Widget) => void;
  closeDialog: () => void;
  setFreshWidgetData: (widget: Widget | null) => void;
}

// Helper function to extract widget type information
function extractWidgetTypeInfo(widget: Widget): { type: string; subtype?: string } {
  switch (widget.type.toLowerCase()) {
    case 'datatable':
      return { type: 'DataTable' };
    case 'chart':
      const configs = widget.configs as Record<string, unknown>;
      if (configs?.chartType && typeof configs.chartType === 'string') {
        return { type: 'Chart', subtype: configs.chartType };
      }
      return { type: 'Chart' };
    default:
      return { type: widget.type };
  }
}

export const useWidgetDialogStore = create<WidgetDialogState>()(
  devtools(
    (set) => ({
      // Initial state
      isDialogOpen: false,
      selectedItem: null,
      mode: 'create',
      editingWidget: null,
      editingWidgetId: null,
      freshWidgetData: null,

      // Actions
      openCreateDialog: (type: string, subtype?: string) => {
        console.log('🟢 Zustand: Opening create dialog for', { type, subtype });
        set({
          isDialogOpen: true,
          mode: 'create',
          selectedItem: { type, subtype },
          editingWidget: null,
          editingWidgetId: null,
          freshWidgetData: null,
        });
      },

      openEditDialog: (widget: Widget) => {
        console.log('🟡 Zustand: Opening edit dialog for widget', widget.id);
        const { type, subtype } = extractWidgetTypeInfo(widget);
        
        set({
          isDialogOpen: true,
          mode: 'edit',
          selectedItem: { type, subtype },
          editingWidget: widget,
          editingWidgetId: widget.id,
          freshWidgetData: null, // Will be set when fresh data is fetched
        });
      },

      closeDialog: () => {
        console.log('🔴 Zustand: Closing dialog');
        set({
          isDialogOpen: false,
          // Keep other data intact for potential immediate reopening
        });
      },

      setFreshWidgetData: (widget: Widget | null) => {
        console.log('Zustand: Setting fresh widget data', widget?.id);
        set({ freshWidgetData: widget });
      },
    }),
    {
      name: 'widget-dialog-store',
    }
  )
);

// Selectors for common use cases
export const useDialogState = () => {
  const store = useWidgetDialogStore();
  return {
    isDialogOpen: store.isDialogOpen,
    mode: store.mode,
    selectedItem: store.selectedItem,
  };
};

export const useEditingWidget = () => {
  const store = useWidgetDialogStore();
  return {
    editingWidget: store.editingWidget,
    editingWidgetId: store.editingWidgetId,
    freshWidgetData: store.freshWidgetData,
    // Use fresh data if available, otherwise fall back to editing widget
    currentWidget: store.freshWidgetData || store.editingWidget,
  };
};

export const useDialogActions = () => {
  const store = useWidgetDialogStore();
  return {
    openCreateDialog: store.openCreateDialog,
    openEditDialog: store.openEditDialog,
    closeDialog: store.closeDialog,
    setFreshWidgetData: store.setFreshWidgetData,
  };
};
