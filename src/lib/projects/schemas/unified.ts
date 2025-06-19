import * as z from "zod";


/** Common validation patterns */
const PATTERNS = {
  hostname: /^(?!-)(?:[a-zA-Z0-9-]{1,63}(?<!-)\.)*[a-zA-Z0-9-]{1,63}(?<!-)$/,
  localhost: /^localhost$/i,
  database: /^[a-zA-Z0-9_-]+$/,
  title: /^[a-zA-Z0-9\s._-]+$/,
} as const;

/** Validation limits */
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

/** Consistent error messages */
const MESSAGES = {
  required: (field: string) => `${field} is required`,
  minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
  maxLength: (field: string, max: number) => `${field} cannot exceed ${max} characters`,
  invalidFormat: (field: string, format: string) => `Invalid ${field} format. ${format}`,
  invalidRange: (field: string, min: number, max: number) => `${field} must be between ${min} and ${max}`,
} as const;

// PRIMITIVE SCHEMAS

/** Schema for project title */
export const ProjectTitleSchema = z.string()
  .min(LIMITS.project.title.min, MESSAGES.required("Project title"))
  .max(LIMITS.project.title.max, MESSAGES.maxLength("Project title", LIMITS.project.title.max))
  .regex(PATTERNS.title, MESSAGES.invalidFormat("project title", "Only letters, numbers, spaces, dots, underscores and hyphens allowed"));

/** Schema for project description */
export const ProjectDescriptionSchema = z.string()
  .max(LIMITS.project.description.max, MESSAGES.maxLength("Description", LIMITS.project.description.max))
  .optional();

/** Schema for connection title */
export const ConnectionTitleSchema = z.string()
  .min(LIMITS.connection.title.min, MESSAGES.required("Connection title"))
  .max(LIMITS.connection.title.max, MESSAGES.maxLength("Connection title", LIMITS.connection.title.max));

/** Schema for database host */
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

/** Schema for database port */
export const DatabasePortSchema = z.number()
  .min(LIMITS.connection.port.min, MESSAGES.required("Port"))
  .max(LIMITS.connection.port.max, MESSAGES.invalidRange("Port", LIMITS.connection.port.min, LIMITS.connection.port.max));

/** Schema for database name */
export const DatabaseNameSchema = z.string()
  .min(LIMITS.connection.database.min, MESSAGES.required("Database name"))
  .max(LIMITS.connection.database.max, MESSAGES.maxLength("Database name", LIMITS.connection.database.max))
  .regex(PATTERNS.database, MESSAGES.invalidFormat("database name", "Only letters, numbers, hyphens, and underscores allowed"));

/** Schema for database user */
export const DatabaseUserSchema = z.string()
  .min(LIMITS.connection.user.min, MESSAGES.required("Username"))
  .max(LIMITS.connection.user.max, MESSAGES.maxLength("Username", LIMITS.connection.user.max));

/** Schema for database password */
export const DatabasePasswordSchema = z.string()
  .min(LIMITS.connection.password.min, MESSAGES.required("Password"));

// ✅ NUEVO: Schema opcional para password (para conexiones existentes)
export const DatabasePasswordOptionalSchema = z.string().optional();

// CONNECTION SCHEMAS

/** Base schema for connection configuration */
export const DatabaseConfigSchema = z.object({
  title: ConnectionTitleSchema,
  host: DatabaseHostSchema,
  port: DatabasePortSchema,
  database: DatabaseNameSchema,
  user: DatabaseUserSchema,
  password: DatabasePasswordSchema,
});

/** Schema for validating connection (includes SSL) */
export const ConnectionValidationSchema = DatabaseConfigSchema.extend({
  ssl: z.boolean().optional().default(false),
});

/** Schema for creating connection */
export const ConnectionCreateSchema = DatabaseConfigSchema;

/** Schema for connection forms (with type coercion) */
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

// ✅ NUEVO: Schema para formularios de conexión con password opcional (para edición)
export const ConnectionFormOptionalPasswordSchema = z.object({
  title: ConnectionTitleSchema,
  host: DatabaseHostSchema,
  port: z.coerce.number()
    .min(LIMITS.connection.port.min, MESSAGES.required("Port"))
    .max(LIMITS.connection.port.max, MESSAGES.invalidRange("Port", LIMITS.connection.port.min, LIMITS.connection.port.max)),
  database: DatabaseNameSchema,
  user: DatabaseUserSchema,
  password: DatabasePasswordOptionalSchema,
});

/** Schema for updating connection */
export const ConnectionUpdateSchema = DatabaseConfigSchema.extend({
  id: z.string().min(1, MESSAGES.required("Connection ID")),
});

/** Schema for deleting connection */
export const ConnectionDeleteSchema = z.object({
  id: z.string().min(1, MESSAGES.required("Connection ID")),
});

// PROJECT SCHEMAS

/** Base schema for project data */
export const ProjectBaseSchema = z.object({
  title: ProjectTitleSchema,
  description: ProjectDescriptionSchema,
  isPublic: z.boolean().optional().default(false),
});

/** Schema for project form (without connections) */
export const ProjectFormSchema = ProjectBaseSchema;

/** Schema for creating project (with at least one connection) */
export const ProjectCreateSchema = ProjectBaseSchema.extend({
  connections: z.array(DatabaseConfigSchema)
    .min(1, "At least one database connection is required for creating a project"),
});

/** Schema for creating project as draft (without required connections) */
export const ProjectCreateDraftSchema = ProjectBaseSchema.extend({
  connections: z.array(DatabaseConfigSchema).optional().default([]),
});

/** Schema for updating project */
export const ProjectUpdateSchema = ProjectBaseSchema.extend({
  id: z.string().min(1, MESSAGES.required("Project ID")),
}).partial().required({ id: true });

// ✅ NUEVO: Schema para actualizar proyecto con conexiones que pueden tener password opcional
export const ProjectUpdateWithConnectionsSchema = ProjectBaseSchema.extend({
  id: z.string().min(1, MESSAGES.required("Project ID")),
  connections: z.array(
    DatabaseConfigSchema.extend({
      id: z.string().optional(),
      isExisting: z.boolean().optional(),
      // Permitir que password sea "KEEP_CURRENT_PASSWORD" para conexiones existentes
      password: z.string().refine(
        (val) => val.length >= LIMITS.connection.password.min || val === "KEEP_CURRENT_PASSWORD",
        MESSAGES.required("Password")
      ),
    })
  ).optional(),
}).partial().required({ id: true });

/** Schema for deleting project */
export const ProjectDeleteSchema = z.object({
  id: z.string().min(1, MESSAGES.required("Project ID")),
});

// SPECIALIZED SCHEMAS
// ==========================================

/** Schema for revalidating connections */
export const ProjectRevalidateSchema = z.object({
  projectId: z.string().min(1, MESSAGES.required("Project ID")),
  connectionIds: z.array(z.string()).optional(),
});

/** Schema for searching projects */
export const ProjectSearchSchema = z.object({
  query: z.string().optional(),
  isPublic: z.boolean().optional(),
  userId: z.string().optional(),
  limit: z.number().min(1).max(100).optional().default(20),
  offset: z.number().min(0).optional().default(0),
});

/** Schema for pagination */
export const PaginationSchema = z.object({
  page: z.number().min(1).optional().default(1),
  limit: z.number().min(1).max(100).optional().default(20),
});

// ✅ NUEVOS SCHEMAS PARA MANEJO DE CONEXIONES SEGURAS

/** Schema para validar datos de conexión existente (permite KEEP_CURRENT_PASSWORD) */
export const ExistingConnectionSchema = z.object({
  id: z.string().optional(),
  title: ConnectionTitleSchema,
  host: DatabaseHostSchema,
  port: z.coerce.number()
    .min(LIMITS.connection.port.min, MESSAGES.required("Port"))
    .max(LIMITS.connection.port.max, MESSAGES.invalidRange("Port", LIMITS.connection.port.min, LIMITS.connection.port.max)),
  database: DatabaseNameSchema,
  user: DatabaseUserSchema,
  password: z.string().min(1), // Puede ser password real o "KEEP_CURRENT_PASSWORD"
  isExisting: z.boolean().optional().default(false),
});

/** Schema dinámico para crear conexiones según si es nueva o existente */
export const createConnectionSchema = (isExisting: boolean = false) => {
  if (isExisting) {
    return ConnectionFormOptionalPasswordSchema.extend({
      isExisting: z.boolean().optional().default(true),
    });
  } else {
    return ConnectionFormSchema.extend({
      isExisting: z.boolean().optional().default(false),
    });
  }
};

// DERIVED TYPES

export type DatabaseConfigData = z.infer<typeof DatabaseConfigSchema>;
export type ConnectionValidationData = z.infer<typeof ConnectionValidationSchema>;
export type ConnectionCreateData = z.infer<typeof ConnectionCreateSchema>;
export type ConnectionFormData = z.infer<typeof ConnectionFormSchema>;
// ✅ NUEVO: Tipo para formularios con password opcional
export type ConnectionFormOptionalPasswordData = z.infer<typeof ConnectionFormOptionalPasswordSchema>;
export type ConnectionUpdateData = z.infer<typeof ConnectionUpdateSchema>;
export type ConnectionDeleteData = z.infer<typeof ConnectionDeleteSchema>;

export type ProjectBaseData = z.infer<typeof ProjectBaseSchema>;
export type ProjectFormData = z.infer<typeof ProjectFormSchema>;
export type ProjectCreateData = z.infer<typeof ProjectCreateSchema>;
export type ProjectCreateDraftData = z.infer<typeof ProjectCreateDraftSchema>;
export type ProjectUpdateData = z.infer<typeof ProjectUpdateSchema>;
// ✅ NUEVO: Tipo para actualización con conexiones
export type ProjectUpdateWithConnectionsData = z.infer<typeof ProjectUpdateWithConnectionsSchema>;
export type ProjectDeleteData = z.infer<typeof ProjectDeleteSchema>;

export type ProjectRevalidateData = z.infer<typeof ProjectRevalidateSchema>;
export type ProjectSearchData = z.infer<typeof ProjectSearchSchema>;
export type PaginationData = z.infer<typeof PaginationSchema>;

// ✅ NUEVOS TIPOS
export type ExistingConnectionData = z.infer<typeof ExistingConnectionSchema>;

// HELPERS AND UTILITIES

/** Validate multiple connections */
export const validateConnections = (connections: unknown[]) => {
  return z.array(DatabaseConfigSchema).safeParse(connections);
};

/** Validate complete project */
export const validateProject = (data: unknown) => {
  return ProjectCreateSchema.safeParse(data);
};

/** Validate project as draft */
export const validateProjectDraft = (data: unknown) => {
  return ProjectCreateDraftSchema.safeParse(data);
};

// ✅ NUEVAS FUNCIONES HELPER

/** Validate connection based on whether it's existing or new */
export const validateConnectionForm = (data: unknown, isExisting: boolean = false) => {
  const schema = createConnectionSchema(isExisting);
  return schema.safeParse(data);
};

/** Validate project update with connections */
export const validateProjectUpdateWithConnections = (data: unknown) => {
  return ProjectUpdateWithConnectionsSchema.safeParse(data);
};

/** Helper to create appropriate validation schema for connection forms */
export const getConnectionFormSchema = (isExisting: boolean = false) => {
  if (isExisting) {
    return ConnectionFormSchema.extend({
      password: z.string().optional(),
      isExisting: z.boolean().optional().default(true),
    });
  } else {
    return ConnectionFormSchema.extend({
      isExisting: z.boolean().optional().default(false),
    });
  }
};
// BUSINESS RULES

/** Business rules for projects */
export const PROJECT_RULES = {
  /** A project requires at least one valid connection to be published */
  REQUIRES_VALID_CONNECTION_FOR_PUBLISH: true,
  /** Projects can exist as drafts without connections */
  ALLOW_DRAFT_WITHOUT_CONNECTIONS: true,
  /** Maximum number of connections per project */
  MAX_CONNECTIONS_PER_PROJECT: 10,
  /** Timeout for connection validation (ms) */
  CONNECTION_VALIDATION_TIMEOUT: 30000,
  // ✅ NUEVAS REGLAS DE NEGOCIO
  /** Allow keeping existing passwords when updating connections */
  ALLOW_KEEP_CURRENT_PASSWORD: true,
  /** Placeholder string for keeping current password */
  KEEP_CURRENT_PASSWORD_PLACEHOLDER: "KEEP_CURRENT_PASSWORD",
} as const;
