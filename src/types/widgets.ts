export interface Widget {
  type: string;
  subtypes?: string[];
}

export interface SelectedItem {
  type: string;
  subtype?: string;
}

export type ConfigData = Record<string, unknown>;