// src/lib/projects/schemas/unified.ts - Schemas de validación unificados
import * as z from "zod";

// ==========================================
// 🧩 SCHEMAS BASE REUTILIZABLES
// ==========================================

/** Patrones de validación comunes */
const PATTERNS = {
  hostname: /^(?!-)(?:[a-zA-Z0-9-]{1,63}(?<!-)\.)*[a-zA-Z0-9-]{1,63}(?<!-)$/,
  localhost: /^localhost$/i,
  database: /^[a-zA-Z0-9_-]+$/,
  title: /^[a-zA-Z0-9\s._-]+$/,
} as const;

/** Límites de validación */
const LIMITS = {
  project: {
    title: { min: 1, max: 100 },
    description: { max: 500 },
  },
  connection: {
    title: { min: 1, max: 50 },
    database: { min: 1, max: 60 },
    user: { min: 1, max: 50 },
    password: { min: 1, max: 255 },
    port: { min: 1, max: 65535 },
  },
} as const;

/** Mensajes de error consistentes */
const MESSAGES = {
  required: (field: string) => `${field} is required`,
  minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
  maxLength: (field: string, max: number) => `${field} cannot exceed ${max} characters`,
  invalidFormat: (field: string, format: string) => `Invalid ${field} format. ${format}`,
  invalidRange: (field: string, min: number, max: number) => `${field} must be between ${min} and ${max}`,
} as const;

// ==========================================
// 🏗️ SCHEMAS PRIMITIVOS
// ==========================================

/** Schema para título de proyecto */
export const ProjectTitleSchema = z.string()
  .min(LIMITS.project.title.min, MESSAGES.required("Project title"))
  .max(LIMITS.project.title.max, MESSAGES.maxLength("Project title", LIMITS.project.title.max))
  .regex(PATTERNS.title, MESSAGES.invalidFormat("project title", "Only letters, numbers, spaces, dots, underscores and hyphens allowed"));

/** Schema para descripción de proyecto */
export const ProjectDescriptionSchema = z.string()
  .max(LIMITS.project.description.max, MESSAGES.maxLength("Description", LIMITS.project.description.max))
  .optional();

/** Schema para título de conexión */
export const ConnectionTitleSchema = z.string()
  .min(LIMITS.connection.title.min, MESSAGES.required("Connection title"))
  .max(LIMITS.connection.title.max, MESSAGES.maxLength("Connection title", LIMITS.connection.title.max));

/** Schema para host de base de datos */
export const DatabaseHostSchema = z.string()
  .min(1, MESSAGES.required("Host"))
  .refine((value) => {
    // IPv4
    if (z.string().ip({ version: 'v4' }).safeParse(value).success) return true;
    // IPv6
    if (z.string().ip({ version: 'v6' }).safeParse(value).success) return true;
    // localhost
    if (PATTERNS.localhost.test(value)) return true;
    // hostname/domain
    if (PATTERNS.hostname.test(value)) return true;
    return false;
  }, MESSAGES.invalidFormat("host", "Must be a valid IPv4/IPv6 address, 'localhost', or a valid hostname/domain"));

/** Schema para puerto */
export const DatabasePortSchema = z.number()
  .min(LIMITS.connection.port.min, MESSAGES.required("Port"))
  .max(LIMITS.connection.port.max, MESSAGES.invalidRange("Port", LIMITS.connection.port.min, LIMITS.connection.port.max));

/** Schema para nombre de base de datos */
export const DatabaseNameSchema = z.string()
  .min(LIMITS.connection.database.min, MESSAGES.required("Database name"))
  .max(LIMITS.connection.database.max, MESSAGES.maxLength("Database name", LIMITS.connection.database.max))
  .regex(PATTERNS.database, MESSAGES.invalidFormat("database name", "Only letters, numbers, hyphens, and underscores allowed"));

/** Schema para usuario de base de datos */
export const DatabaseUserSchema = z.string()
  .min(LIMITS.connection.user.min, MESSAGES.required("Username"))
  .max(LIMITS.connection.user.max, MESSAGES.maxLength("Username", LIMITS.connection.user.max));

/** Schema para contraseña */
export const DatabasePasswordSchema = z.string()
  .min(LIMITS.connection.password.min, MESSAGES.required("Password"));

// ==========================================
// 🔗 SCHEMAS DE CONEXIÓN
// ==========================================

/** Schema base para configuración de conexión */
export const DatabaseConfigSchema = z.object({
  title: ConnectionTitleSchema,
  host: DatabaseHostSchema,
  port: DatabasePortSchema,
  database: DatabaseNameSchema,
  user: DatabaseUserSchema,
  password: DatabasePasswordSchema,
});

/** Schema para validar conexión (incluye SSL) */
export const ConnectionValidationSchema = DatabaseConfigSchema.extend({
  ssl: z.boolean().optional().default(false),
});

/** Schema para crear conexión */
export const ConnectionCreateSchema = DatabaseConfigSchema;

/** Schema para formularios de conexión (con coercion de tipos) */
export const ConnectionFormSchema = z.object({
  title: ConnectionTitleSchema,
  host: DatabaseHostSchema,
  port: z.coerce.number()
    .min(LIMITS.connection.port.min, MESSAGES.required("Port"))
    .max(LIMITS.connection.port.max, MESSAGES.invalidRange("Port", LIMITS.connection.port.min, LIMITS.connection.port.max)),
  database: DatabaseNameSchema,
  user: DatabaseUserSchema,
  password: DatabasePasswordSchema,
});

/** Schema para actualizar conexión */
export const ConnectionUpdateSchema = DatabaseConfigSchema.extend({
  id: z.string().min(1, MESSAGES.required("Connection ID")),
});

/** Schema para eliminar conexión */
export const ConnectionDeleteSchema = z.object({
  id: z.string().min(1, MESSAGES.required("Connection ID")),
});

// ==========================================
// 📁 SCHEMAS DE PROYECTO
// ==========================================

/** Schema base para datos de proyecto */
export const ProjectBaseSchema = z.object({
  title: ProjectTitleSchema,
  description: ProjectDescriptionSchema,
  isPublic: z.boolean().optional().default(false),
});

/** Schema para formulario de proyecto (sin conexiones) */
export const ProjectFormSchema = ProjectBaseSchema;

/** Schema para crear proyecto (con al menos una conexión) */
export const ProjectCreateSchema = ProjectBaseSchema.extend({
  connections: z.array(DatabaseConfigSchema)
    .min(1, "At least one database connection is required for creating a project"),
});

/** Schema para crear proyecto como draft (sin conexiones requeridas) */
export const ProjectCreateDraftSchema = ProjectBaseSchema.extend({
  connections: z.array(DatabaseConfigSchema).optional().default([]),
});

/** Schema para actualizar proyecto */
export const ProjectUpdateSchema = ProjectBaseSchema.extend({
  id: z.string().min(1, MESSAGES.required("Project ID")),
}).partial().required({ id: true });

/** Schema para eliminar proyecto */
export const ProjectDeleteSchema = z.object({
  id: z.string().min(1, MESSAGES.required("Project ID")),
});

// ==========================================
// 🎯 SCHEMAS ESPECIALIZADOS
// ==========================================

/** Schema para revalidar conexiones */
export const ProjectRevalidateSchema = z.object({
  projectId: z.string().min(1, MESSAGES.required("Project ID")),
  connectionIds: z.array(z.string()).optional(),
});

/** Schema para buscar proyectos */
export const ProjectSearchSchema = z.object({
  query: z.string().optional(),
  isPublic: z.boolean().optional(),
  userId: z.string().optional(),
  limit: z.number().min(1).max(100).optional().default(20),
  offset: z.number().min(0).optional().default(0),
});

/** Schema para paginación */
export const PaginationSchema = z.object({
  page: z.number().min(1).optional().default(1),
  limit: z.number().min(1).max(100).optional().default(20),
});

// ==========================================
// 🔧 TIPOS DERIVADOS
// ==========================================

export type DatabaseConfigData = z.infer<typeof DatabaseConfigSchema>;
export type ConnectionValidationData = z.infer<typeof ConnectionValidationSchema>;
export type ConnectionCreateData = z.infer<typeof ConnectionCreateSchema>;
export type ConnectionFormData = z.infer<typeof ConnectionFormSchema>;
export type ConnectionUpdateData = z.infer<typeof ConnectionUpdateSchema>;
export type ConnectionDeleteData = z.infer<typeof ConnectionDeleteSchema>;

export type ProjectBaseData = z.infer<typeof ProjectBaseSchema>;
export type ProjectFormData = z.infer<typeof ProjectFormSchema>;
export type ProjectCreateData = z.infer<typeof ProjectCreateSchema>;
export type ProjectCreateDraftData = z.infer<typeof ProjectCreateDraftSchema>;
export type ProjectUpdateData = z.infer<typeof ProjectUpdateSchema>;
export type ProjectDeleteData = z.infer<typeof ProjectDeleteSchema>;

export type ProjectRevalidateData = z.infer<typeof ProjectRevalidateSchema>;
export type ProjectSearchData = z.infer<typeof ProjectSearchSchema>;
export type PaginationData = z.infer<typeof PaginationSchema>;

// ==========================================
// 🚀 HELPERS Y UTILIDADES
// ==========================================

/** Validar múltiples conexiones */
export const validateConnections = (connections: unknown[]) => {
  return z.array(DatabaseConfigSchema).safeParse(connections);
};

/** Validar proyecto completo */
export const validateProject = (data: unknown) => {
  return ProjectCreateSchema.safeParse(data);
};

/** Validar proyecto como draft */
export const validateProjectDraft = (data: unknown) => {
  return ProjectCreateDraftSchema.safeParse(data);
};

// ==========================================
// 📋 REGLAS DE NEGOCIO
// ==========================================

/** Reglas de negocio para proyectos */
export const PROJECT_RULES = {
  /** Un proyecto necesita al menos una conexión válida para ser publicado */
  REQUIRES_VALID_CONNECTION_FOR_PUBLISH: true,
  /** Proyectos pueden existir como draft sin conexiones */
  ALLOW_DRAFT_WITHOUT_CONNECTIONS: true,
  /** Máximo número de conexiones por proyecto */
  MAX_CONNECTIONS_PER_PROJECT: 10,
  /** Tiempo de timeout para validación de conexión (ms) */
  CONNECTION_VALIDATION_TIMEOUT: 30000,
} as const;
