'use server';

import { REVALIDATE_SECONDS } from "@/lib/revalidate";
import { z } from "zod";
import { revalidateTag } from 'next/cache';

// Schema de validación
const ProjectIdSchema = z.string().min(1, "Project ID is required");

export async function getProjectSchema(projectId: string) {
  // Validar entrada
  const validation = ProjectIdSchema.safeParse(projectId);
  if (!validation.success) {
    throw new Error("Invalid project ID: " + validation.error.message);
  }

  // Generate a unique cache tag for this project.
  // Using a consistent hash of projectId or encryptedDbAccess is best in production.
  const schemaCacheTag = `db-schema-${projectId}`;

  try {
    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/getschema`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ projectId }),
      next: {
        revalidate: REVALIDATE_SECONDS, // Revalidate the scheme every week (7 days)
        tags: [schemaCacheTag],
      },
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to fetch schema from API.');
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error('Error in getProjectSchema Server Action:', err);
    return { error: 'Failed to retrieve database schema.' };
  }
}

// Server Action to revalidate the schema on demand
export async function revalidateProjectSchema(projectId: string) {
  'use server';
  const schemaCacheTag = `db-schema-${projectId}`;
  revalidateTag(schemaCacheTag);
  console.log(`Schema revalidation triggered for project: ${projectId}`);
  return { success: true };
}