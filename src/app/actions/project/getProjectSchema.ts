// app/actions/schema.ts
'use server'; // Marca esto como una Server Action

import { revalidateTag } from 'next/cache';

// Esta Server Action es la que tus componentes de React llamarán.
export async function getProjectSchema(projectId: string) {
  // Genera un tag de caché único para este proyecto.
  // Usar un hash consistente de projectId o encryptedDbAccess es mejor en producción.
  const schemaCacheTag = `db-schema-${projectId}`;

  try {
    // Llama a tu API Route interna de introspección usando `fetch`.
    // Next.js extenderá esta llamada `fetch` para su sistema de caché.
    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/getschema`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Envía las credenciales encriptadas y el ID del proyecto
      body: JSON.stringify({ projectId }),
      next: {
        revalidate: 60 * 60 * 24 * 7, // Revalida el esquema cada semana (7 días)
        tags: [schemaCacheTag], // Un tag para revalidar este esquema específicamente
      },
      // Para desarrollo: si tu Next.js app y esta API Route están en el mismo host/puerto
      // y estás en un entorno como Vercel, asegúrate de usar la URL completa.
      // process.env.NEXT_PUBLIC_APP_URL debería apuntar a tu URL pública (ej. https://tudominio.com)
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to fetch schema from API.');
    }

    const data = await res.json();
    return data; // Devuelve solo la lista de tablas
  } catch (err) {
    console.error('Error in getProjectSchema Server Action:', err);
    // En producción, solo devuelve un mensaje genérico al cliente.
    return { error: 'Failed to retrieve database schema.' };
  }
}

// Server Action para revalidar el esquema bajo demanda
export async function revalidateProjectSchema(projectId: string) {
  'use server';
  const schemaCacheTag = `db-schema-${projectId}`;
  revalidateTag(schemaCacheTag);
  console.log(`Schema revalidation triggered for project: ${projectId}`);
  return { success: true };
}