"use server"

import { encrypt } from "@/lib/crypto/crypto";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";
import { ProjectSchema } from "./projectSchema";

export async function CreateProject(
    data: ProjectSchema, 
    userID: string
  ){
  
  // Construct the object containing database access details
  const dbAccess = {
    host: data.host,
    port: Number(data.port),
    database: data.database,
    user: data.user,
    password: data.password,
    ssl: data.host === 'localhost' ? false : { rejectUnauthorized: true }
  };

  // Quick query with PGConnection service
  const { error } = await withPgConnection(dbAccess, async (client) => {
    await client.query("SELECT 1");
  });

  if (error) {
    return { 
      success: false, 
      error, 
      message: "Could not connect to the external database. Please verify the data." 
    };
  }

  // Stringify and encrypt the config
  const dbAccessJsonString = JSON.stringify(dbAccess);
  const encryptedDbAccess = encrypt(dbAccessJsonString);
  
  // Create the project in Prisma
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
    console.log("Error creating project:", error);
    // You might want to handle specific Prisma errors (e.g., unique constraint for title)
    // For now, return a generic error
    return { success: false, error: "Failed to create project." };
  }
}