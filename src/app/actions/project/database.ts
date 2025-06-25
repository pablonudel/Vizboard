"use server";

// Creates a database schema using knex-schema-inspector
export default async function CreateDbSchema(connectionId: string) {
  if (!connectionId || typeof connectionId !== 'string') {
    throw new Error("Invalid connection ID provided");
  }

  try {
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
