// src/app/actions/project/index.ts - Exportaciones organizadas de server actions

// ==========================================
// 🔄 CRUD OPERATIONS
// ==========================================

export {
  createProjectWithConnections,
  updateProject,
  deleteProject,
  getProjectWithConnections,
  getUserProjects,
  type UpdateProjectData
} from "./crud";

// ==========================================
// ✅ VALIDATION OPERATIONS
// ==========================================

export {
  validateProjectConnections,
  validateConnectionsQuietly
} from "./validation";

// ==========================================
// 🔄 REVALIDATION OPERATIONS  
// ==========================================

export {
  revalidateProjectConnections,
  revalidateProjectSchema,
  revalidateProjectSchemaCache
} from "./revalidation";

// ==========================================
// 🔗 CONNECTION OPERATIONS
// ==========================================

export {
  deleteConnection,
  getProjectSchema
} from "./connections";

// ==========================================
// 🗄️ DATABASE OPERATIONS
// ==========================================

export { default as CreateDbSchema } from "./database";

// ==========================================
// 📋 LEGACY COMPATIBILITY (Temporal)
// ==========================================

// Re-exportar funciones individuales para compatibilidad con imports existentes
export { createProjectWithConnections as createProject } from "./crud";
export { deleteProject as deleteProjectAction } from "./crud";
export { updateProject as updateProjectAction } from "./crud";
export { revalidateProjectConnections as revalidateConnections } from "./revalidation";
export { validateProjectConnections as validateConnections } from "./validation";
export { getProjectSchema as getSchema } from "./connections";
