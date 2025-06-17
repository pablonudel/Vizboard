// src/lib/projects/schemas/index.ts - Exportaciones unificadas de schemas

// ==========================================
// 🎯 SCHEMAS PRINCIPALES (USAR ESTOS)
// ==========================================

// Schemas de proyecto
export {
  ProjectBaseSchema,
  ProjectFormSchema,
  ProjectCreateSchema,
  ProjectCreateDraftSchema,
  ProjectUpdateSchema,
  ProjectDeleteSchema,
  ProjectRevalidateSchema,
  ProjectSearchSchema,
} from "./unified";

// Schemas de conexión
export {
  DatabaseConfigSchema,
  ConnectionValidationSchema,
  ConnectionCreateSchema,
  ConnectionFormSchema,
  ConnectionUpdateSchema,
  ConnectionDeleteSchema,
} from "./unified";

// Schemas primitivos (para componentes específicos)
export {
  ProjectTitleSchema,
  ProjectDescriptionSchema,
  ConnectionTitleSchema,
  DatabaseHostSchema,
  DatabasePortSchema,
  DatabaseNameSchema,
  DatabaseUserSchema,
  DatabasePasswordSchema,
} from "./unified";

// Schemas de utilidad
export {
  PaginationSchema,
} from "./unified";

// ==========================================
// 🔧 TIPOS DERIVADOS
// ==========================================

export type {
  DatabaseConfigData,
  ConnectionValidationData,
  ConnectionCreateData,
  ConnectionFormData,
  ConnectionUpdateData,
  ConnectionDeleteData,
  ProjectBaseData,
  ProjectFormData,
  ProjectCreateData,
  ProjectCreateDraftData,
  ProjectUpdateData,
  ProjectDeleteData,
  ProjectRevalidateData,
  ProjectSearchData,
  PaginationData,
} from "./unified";

// ==========================================
// 🚀 HELPERS Y REGLAS DE NEGOCIO
// ==========================================

export {
  validateConnections,
  validateProject,
  validateProjectDraft,
  PROJECT_RULES,
} from "./unified";
