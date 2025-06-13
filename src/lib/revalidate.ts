// src/lib/revalidate.ts
// Variable global para el tiempo de revalidación (en segundos)

export const REVALIDATE_SECONDS = process.env.NODE_ENV === "development"
  ? 3600 // 1 minuto en desarrollo
  : 3600; // 1 hora en producción
