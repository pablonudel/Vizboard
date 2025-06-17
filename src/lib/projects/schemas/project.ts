// src/lib/projects/schemas/project.ts - Schemas de validación para proyectos
import * as z from "zod";

export const ProjectFormSchema = z.object({
  title: z.string().min(1, {
    message: "Project title is required",
  }).max(100, {
    message: "Project title cannot exceed 100 characters.",
  }),

  description: z.string().max(500, {
    message: "Description cannot exceed 500 characters.",
  }).optional(),

  isPublic: z.boolean().optional().default(false),
});

export const ProjectUpdateSchema = z.object({
  id: z.string().min(1, "Project ID is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  isPublic: z.boolean().optional(),
});

export const ProjectCreateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  isPublic: z.boolean().optional().default(false),
  connections: z.array(z.object({
    title: z.string().min(1, "Connection title is required"),
    host: z.string().min(1, "Host is required"),
    port: z.number().min(1).max(65535),
    database: z.string().min(1, "Database name is required"),
    user: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
  })).min(1, "At least one database connection is required for creating a project"),
});

export const ProjectDeleteSchema = z.object({
  id: z.string().min(1, "Project ID is required"),
});

// Tipos derivados
export type ProjectFormData = z.infer<typeof ProjectFormSchema>;
export type ProjectUpdateData = z.infer<typeof ProjectUpdateSchema>;
export type ProjectCreateData = z.infer<typeof ProjectCreateSchema>;
export type ProjectDeleteData = z.infer<typeof ProjectDeleteSchema>;
