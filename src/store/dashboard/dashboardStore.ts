/**
 * Dashboard Store - Phase 1: UI State Management
 * 
 * This store manages UI state for the dashboard without interfering with
 * existing SWR data fetching. It focuses on:
 * - Active connection selection
 * - UI state (sidebar, dialogs, etc.)
 * - Multi-project navigation state
 * 
 * Data fetching remains with SWR hooks for now.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// === UI STATE TYPES ===

interface SidebarState {
  isOpen: boolean;
  isCollapsed: boolean;
  activeTab: 'widgets' | 'connections' | 'settings';
}

interface DialogState {
  widgetConfig: {
    isOpen: boolean;
    widgetType: string | null;
    widgetId: string | null; // null for new widgets
  };
  connectionManager: {
    isOpen: boolean;
    connectionId: string | null;
  };
}

interface ProjectNavigationState {
  currentProjectId: string | null;
  recentProjects: string[]; // Recently viewed project IDs
  quickSwitchOpen: boolean;
}

interface ConnectionState {
  activeConnectionId: string | null; // Selected connection for new widgets
  availableConnections: string[]; // IDs of available connections
}

// === MAIN STORE INTERFACE ===

interface DashboardStore {
  // UI State
  sidebar: SidebarState;
  dialogs: DialogState;
  navigation: ProjectNavigationState;
  connection: ConnectionState;
  
  // UI Actions
  setSidebarOpen: (isOpen: boolean) => void;
  setSidebarCollapsed: (isCollapsed: boolean) => void;
  setSidebarTab: (tab: SidebarState['activeTab']) => void;
  
  // Dialog Actions
  openWidgetConfig: (widgetType: string, widgetId?: string) => void;
  closeWidgetConfig: () => void;
  openConnectionManager: (connectionId?: string) => void;
  closeConnectionManager: () => void;
  closeAllDialogs: () => void;
  
  // Navigation Actions
  setCurrentProject: (projectId: string) => void;
  addRecentProject: (projectId: string) => void;
  setQuickSwitchOpen: (isOpen: boolean) => void;
  
  // Connection Actions
  setActiveConnection: (connectionId: string | null) => void;
  setAvailableConnections: (connectionIds: string[]) => void;
  
  // Reset/Clear Actions
  resetDashboardState: () => void;
  resetProjectState: () => void;
}

// === INITIAL STATE ===

const initialState = {
  sidebar: {
    isOpen: true,
    isCollapsed: false,
    activeTab: 'widgets' as const,
  },
  dialogs: {
    widgetConfig: {
      isOpen: false,
      widgetType: null,
      widgetId: null,
    },
    connectionManager: {
      isOpen: false,
      connectionId: null,
    },
  },
  navigation: {
    currentProjectId: null,
    recentProjects: [],
    quickSwitchOpen: false,
  },
  connection: {
    activeConnectionId: null,
    availableConnections: [],
  },
};

// === STORE IMPLEMENTATION ===

export const useDashboardStore = create<DashboardStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // === UI ACTIONS ===
      setSidebarOpen: (isOpen) =>
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen },
        }), false, 'setSidebarOpen'),

      setSidebarCollapsed: (isCollapsed) =>
        set((state) => ({
          sidebar: { ...state.sidebar, isCollapsed },
        }), false, 'setSidebarCollapsed'),

      setSidebarTab: (activeTab) =>
        set((state) => ({
          sidebar: { ...state.sidebar, activeTab },
        }), false, 'setSidebarTab'),

      // === DIALOG ACTIONS ===
      openWidgetConfig: (widgetType, widgetId) =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            widgetConfig: {
              isOpen: true,
              widgetType,
              widgetId: widgetId || null,
            },
          },
        }), false, 'openWidgetConfig'),

      closeWidgetConfig: () =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            widgetConfig: {
              isOpen: false,
              widgetType: null,
              widgetId: null,
            },
          },
        }), false, 'closeWidgetConfig'),

      openConnectionManager: (connectionId) =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            connectionManager: {
              isOpen: true,
              connectionId: connectionId || null,
            },
          },
        }), false, 'openConnectionManager'),

      closeConnectionManager: () =>
        set((state) => ({
          dialogs: {
            ...state.dialogs,
            connectionManager: {
              isOpen: false,
              connectionId: null,
            },
          },
        }), false, 'closeConnectionManager'),

      closeAllDialogs: () =>
        set(() => ({
          dialogs: {
            widgetConfig: {
              isOpen: false,
              widgetType: null,
              widgetId: null,
            },
            connectionManager: {
              isOpen: false,
              connectionId: null,
            },
          },
        }), false, 'closeAllDialogs'),

      // === NAVIGATION ACTIONS ===
      setCurrentProject: (projectId) => {
        const { addRecentProject } = get();
        set((state) => ({
          navigation: { ...state.navigation, currentProjectId: projectId },
        }), false, 'setCurrentProject');
        addRecentProject(projectId);
      },

      addRecentProject: (projectId) =>
        set((state) => {
          const recent = state.navigation.recentProjects.filter(id => id !== projectId);
          recent.unshift(projectId);
          return {
            navigation: {
              ...state.navigation,
              recentProjects: recent.slice(0, 5), // Keep only 5 recent projects
            },
          };
        }, false, 'addRecentProject'),

      setQuickSwitchOpen: (quickSwitchOpen) =>
        set((state) => ({
          navigation: { ...state.navigation, quickSwitchOpen },
        }), false, 'setQuickSwitchOpen'),

      // === CONNECTION ACTIONS ===
      setActiveConnection: (activeConnectionId) =>
        set((state) => ({
          connection: { ...state.connection, activeConnectionId },
        }), false, 'setActiveConnection'),

      setAvailableConnections: (availableConnections) =>
        set((state) => ({
          connection: { ...state.connection, availableConnections },
        }), false, 'setAvailableConnections'),

      // === RESET ACTIONS ===
      resetDashboardState: () =>
        set(initialState, false, 'resetDashboardState'),

      resetProjectState: () =>
        set((state) => ({
          ...state,
          navigation: {
            ...initialState.navigation,
            currentProjectId: state.navigation.currentProjectId, // Keep current project
          },
          connection: initialState.connection,
        }), false, 'resetProjectState'),
    }),
    {
      name: 'dashboard-store',
      enabled: process.env.NODE_ENV === 'development',
    }
  )
);

// === SELECTOR HOOKS ===

/**
 * Hook for sidebar state
 */
export const useSidebarState = () => {
  const sidebar = useDashboardStore((state) => state.sidebar);
  const setSidebarOpen = useDashboardStore((state) => state.setSidebarOpen);
  const setSidebarCollapsed = useDashboardStore((state) => state.setSidebarCollapsed);
  const setSidebarTab = useDashboardStore((state) => state.setSidebarTab);

  return {
    ...sidebar,
    setSidebarOpen,
    setSidebarCollapsed,
    setSidebarTab,
  };
};

/**
 * Hook for dialog state
 */
export const useDialogState = () => {
  const dialogs = useDashboardStore((state) => state.dialogs);
  const openWidgetConfig = useDashboardStore((state) => state.openWidgetConfig);
  const closeWidgetConfig = useDashboardStore((state) => state.closeWidgetConfig);
  const openConnectionManager = useDashboardStore((state) => state.openConnectionManager);
  const closeConnectionManager = useDashboardStore((state) => state.closeConnectionManager);
  const closeAllDialogs = useDashboardStore((state) => state.closeAllDialogs);

  return {
    ...dialogs,
    openWidgetConfig,
    closeWidgetConfig,
    openConnectionManager,
    closeConnectionManager,
    closeAllDialogs,
  };
};

/**
 * Hook for project navigation
 */
export const useProjectNavigation = () => {
  const navigation = useDashboardStore((state) => state.navigation);
  const setCurrentProject = useDashboardStore((state) => state.setCurrentProject);
  const addRecentProject = useDashboardStore((state) => state.addRecentProject);
  const setQuickSwitchOpen = useDashboardStore((state) => state.setQuickSwitchOpen);

  return {
    ...navigation,
    setCurrentProject,
    addRecentProject,
    setQuickSwitchOpen,
  };
};

/**
 * Hook for connection management
 */
export const useConnectionState = () => {
  const connection = useDashboardStore((state) => state.connection);
  const setActiveConnection = useDashboardStore((state) => state.setActiveConnection);
  const setAvailableConnections = useDashboardStore((state) => state.setAvailableConnections);

  return {
    ...connection,
    setActiveConnection,
    setAvailableConnections,
  };
};

/**
 * Hook for widget configuration dialog
 */
export const useWidgetConfigDialog = () => {
  const widgetConfig = useDashboardStore((state) => state.dialogs.widgetConfig);
  const openWidgetConfig = useDashboardStore((state) => state.openWidgetConfig);
  const closeWidgetConfig = useDashboardStore((state) => state.closeWidgetConfig);

  return {
    ...widgetConfig,
    openWidgetConfig,
    closeWidgetConfig,
  };
};

/**
 * Compatibility hook with existing useWidgetDialog
 */
export const useWidgetDialogCompat = () => {
  const { isOpen, widgetType, openWidgetConfig, closeWidgetConfig } = useWidgetConfigDialog();

  return {
    isDialogOpen: isOpen,
    selectedItem: widgetType ? { type: widgetType } : null,
    handleItemClick: openWidgetConfig,
    closeDialog: closeWidgetConfig,
  };
};

// === UTILITY FUNCTIONS ===

/**
 * Initialize dashboard store with project data
 */
export const initializeDashboardStore = (projectId: string, connectionIds: string[] = []) => {
  const { setCurrentProject, setAvailableConnections, setActiveConnection } = useDashboardStore.getState();
  
  setCurrentProject(projectId);
  setAvailableConnections(connectionIds);
  
  // Set first connection as active if available
  if (connectionIds.length > 0) {
    setActiveConnection(connectionIds[0]);
  }
};

/**
 * Cleanup dashboard store when leaving project
 */
export const cleanupDashboardStore = () => {
  const { resetProjectState, closeAllDialogs } = useDashboardStore.getState();
  
  closeAllDialogs();
  resetProjectState();
};

export {
    useDashboardStore as default, type ConnectionState, type DashboardStore, type DialogState,
    type ProjectNavigationState, type SidebarState
};

