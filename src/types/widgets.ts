export interface Widget {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  type: string;
  configs: any;
  createdAt: string;
  updatedAt: string;
}

export interface SelectedItem {
  type: string;
  subtype?: string;
}

export type ConfigData = Record<string, unknown>;