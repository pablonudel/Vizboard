// src/lib/projects/schemas/index.ts - Exportaciones unificadas de schemas

// ==========================================
// 🎯 SCHEMAS PRINCIPALES (USAR ESTOS)
// ==========================================

// Schemas de proyecto
export {
  ProjectBaseSchema, ProjectCreateDraftSchema, ProjectCreateSchema, ProjectDeleteSchema, ProjectFormSchema, ProjectRevalidateSchema,
  ProjectSearchSchema, ProjectUpdateSchema
} from "./unified";

// Schemas de conexión
export {
  ConnectionCreateSchema, ConnectionDeleteSchema, ConnectionFormSchema,
  ConnectionUpdateSchema, ConnectionValidationSchema, DatabaseConfigSchema
} from "./unified";

// Schemas primitivos (para componentes específicos)
export {
  ConnectionTitleSchema,
  DatabaseHostSchema, DatabaseNameSchema, DatabasePasswordSchema, DatabasePortSchema, DatabaseUserSchema, ProjectDescriptionSchema, ProjectTitleSchema
} from "./unified";

// Schemas de utilidad
export {
  PaginationSchema
} from "./unified";

// ==========================================
// 🔧 TIPOS DERIVADOS
// ==========================================

export type {
  ConnectionCreateData, ConnectionDeleteData, ConnectionFormData,
  ConnectionUpdateData, ConnectionValidationData, DatabaseConfigData, PaginationData, ProjectBaseData, ProjectCreateData,
  ProjectCreateDraftData, ProjectDeleteData, ProjectFormData, ProjectRevalidateData,
  ProjectSearchData, ProjectUpdateData
} from "./unified";

// ==========================================
// 🚀 HELPERS Y REGLAS DE NEGOCIO
// ==========================================

export {
  PROJECT_RULES, validateConnections,
  validateProject,
  validateProjectDraft
} from "./unified";

