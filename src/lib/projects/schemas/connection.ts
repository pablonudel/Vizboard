// src/lib/projects/schemas/connection.ts - Schemas de validación para conexiones
import * as z from "zod";

const hostnamePattern = /^(?!-)(?:[a-zA-Z0-9-]{1,63}(?<!-)\.)*[a-zA-Z0-9-]{1,63}(?<!-)$/;
const localhostPattern = /^localhost$/i;

export const ConnectionSchema = z.object({
  title: z.string().min(1, {
    message: "Connection title is required",
  }).max(50, {
    message: "Connection title cannot exceed 50 characters.",
  }),

  host: z.string().min(1, {
    message: "Host is required",
  }).refine((value) => {
    if (z.string().ip({ version: 'v4' }).safeParse(value).success) {
      return true;
    }
    if (z.string().ip({ version: 'v6' }).safeParse(value).success) {
      return true;
    }
    if (localhostPattern.test(value)) {
      return true;
    }
    if (hostnamePattern.test(value)) {
      return true;
    }
    return false;
  }, {
    message: "Invalid host format. Must be a valid IPv4/IPv6 address, 'localhost', or a valid hostname/domain.",
  }),
  
  port: z.number()
    .min(1, { message: "Port is required" })
    .max(65535, { message: "Port cannot be greater than 65535." }),

  database: z.string().min(1, {
    message: "Database name is required.",
  }).max(60, {
    message: "Database name cannot exceed 60 characters.",
  }).regex(/^[a-zA-Z0-9_-]+$/, {
    message: "Database name can only contain letters, numbers, hyphens, and underscores.",
  }),

  user: z.string().min(1, {
    message: "Username is required.",
  }).max(50, {
    message: "Username cannot exceed 50 characters.",
  }),
  
  password: z.string().min(1, {
    message: "Password is required",
  }),
});

export const ConnectionUpdateSchema = z.object({
  id: z.string().min(1, "Connection ID is required"),
  title: z.string().min(1, "Title is required"),
  host: z.string().min(1, "Host is required"),
  port: z.number().min(1).max(65535),
  database: z.string().min(1, "Database name is required"),
  user: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const ConnectionValidationSchema = z.object({
  host: z.string().min(1, "Host is required"),
  port: z.number().min(1).max(65535),
  database: z.string().min(1, "Database name is required"),
  user: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  ssl: z.boolean().optional().default(false),
});

// Tipos derivados
export type ConnectionData = z.infer<typeof ConnectionSchema>;
export type ConnectionUpdateData = z.infer<typeof ConnectionUpdateSchema>;
export type ConnectionValidationData = z.infer<typeof ConnectionValidationSchema>;
