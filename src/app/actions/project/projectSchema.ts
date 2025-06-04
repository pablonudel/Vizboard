import * as z from "zod";

const hostnamePattern = /^(?!-)(?:[a-zA-Z0-9-]{1,63}(?<!-)\.)*[a-zA-Z0-9-]{1,63}(?<!-)$/;
const localhostPattern = /^localhost$/i;

export const ProjectSchema = z.object({
  title: z.string().min(1, {
    message: "Project title is required",
  }).max(50, {
    message: "Project title cannot exceed 100 characters.",
  }),

  description: z.string().max(250, {
    message: "Description cannot exceed 500 characters.",
  }).optional(),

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
})

export type ProjectSchema = z.infer<typeof ProjectSchema>;