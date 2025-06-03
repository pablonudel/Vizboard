"use server"
import { encrypt } from "@/lib/crypto/crypto";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";

export async function CreateProject(
    data: {
      title: string, 
      description?: string, 
      host: string,
      port: string,
      database: string,
      user: string,
      password: string
    }, 
    userID: string
  ){
  // 1. Construct the object containing database access details
  const dbConfig = {
    host: data.host,
    port: Number(data.port),
    database: data.database,
    user: data.user,
    password: data.password,
  };

  try {
    await withPgConnection(dbConfig, async (client) => {
      await client.query("SELECT 1");
    });
  } catch (err) {
    console.log("NO");
    
    return { success: false, error: "Could not connect to the external database. Please verify the data." };
  }

  // 2. Stringify the JSON object
  const dbAccessJsonString = JSON.stringify(dbConfig);

  // 3. Encrypt the string
  const encryptedDbAccess = encrypt(dbAccessJsonString);
  
  // 4. Create the project in Prisma
  try {
    const newProject = await prisma.project.create({
      data: {
        userId: userID,
        title: data.title,
        description: data.description,
        dbAccess: encryptedDbAccess,
      },
    });

    console.log("Project created successfully:", newProject.id);
    return {
      success: true,
      project: {
        id: newProject.id,
        title: newProject.title,
        description: newProject.description,
        createdAt: newProject.createdAt,
        database: data.database,
      }
    };
  } catch (error) {
    console.error("Error creating project:", error);
    // You might want to handle specific Prisma errors (e.g., unique constraint for title)
    // For now, return a generic error
    return { success: false, error: "Failed to create project." };
  }
}