"use server";

/**
 * Creates a database schema by analyzing its structure via API call
 * Now uses the improved knex-schema-inspector implementation
 */
export default async function CreateDbSchema(connectionId: string) {
  // Validate input
  if (!connectionId || typeof connectionId !== 'string') {
    throw new Error("Invalid connection ID provided");
  }

  try {
    // Call the API endpoint that uses knex-schema-inspector
    const response = await fetch(`${process.env.NEXTAUTH_URL}/api/createschema`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ connectionId }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API call failed with status ${response.status}`);
    }

    const result = await response.json();
    
    if (result.error) {
      throw new Error(result.error);
    }

    return result.tables;
  } catch (error) {
    console.error("Error creating database schema:", error);
    throw new Error(`Failed to create database schema: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
