// Global variable for revalidation time (in seconds)

export const REVALIDATE_SECONDS = process.env.NODE_ENV === "development"
  ? 60 // 1 minute in development
  : 3600; // 1 hour in production
