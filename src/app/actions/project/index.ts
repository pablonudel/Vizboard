// src/app/actions/project/index.ts - Exportaciones organizadas de server actions

// ==========================================
// 🔄 CRUD OPERATIONS
// ==========================================

export {
  createProjectWithConnections, deleteProject,
  getProjectWithConnections,
  getUserProjects, updateProject, type UpdateProjectData
} from "./crud";

// ==========================================
// ✅ VALIDATION OPERATIONS
// ==========================================

export {
  validateConnectionsQuietly, validateProjectConnections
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
export { getProjectSchema as getSchema } from "./connections";
export { createProjectWithConnections as createProject, deleteProject as deleteProjectAction, updateProject as updateProjectAction } from "./crud";
export { revalidateProjectConnections as revalidateConnections } from "./revalidation";
export { validateProjectConnections as validateConnections } from "./validation";

