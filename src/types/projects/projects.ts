// src/types/project.ts - Tipos compartidos para proyectos

export interface DbConnection {
  id: string;
  title: string;
  projectId: string;
  isValid?: boolean | null;
  validationError?: string | null;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectWithConnections {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  lastIntrospectionAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  dbconnections: DbConnection[];
  // Campos enriquecidos del backend
  totalConnections?: number;
  validConnections?: number;
  hasValidatedConnections?: boolean;
  lastValidationDate?: Date;
}

export interface ProjectListItem {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  databases: string[];
  totalConnections: number;
  validConnections?: number;
  hasValidatedConnections?: boolean;
  lastValidationDate?: Date;
}

export interface ApiProjectsResponse {
  projects: ProjectWithConnections[];
  error?: string;
}

export interface ConnectionDraft {
  id: string;
  title: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  status: "pending" | "valid" | "invalid";
  error?: string;
}

export interface ProjectDraft {
  title: string;
  description?: string;
  isPublic?: boolean;
  connections: ConnectionDraft[];
}
