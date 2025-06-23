import { decrypt } from "@/lib/crypto/crypto"; // ADD IMPORT
import prisma from "@/lib/db/prisma";
import Knex from "knex";
import type { NextApiRequest, NextApiResponse } from "next";

type Response = { success: boolean; error?: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse<Response>) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const { host, port, user, password, database, connectionId, useExistingPassword, persistResult } = req.body;
  if (!host || !port || !user || !database) {
    return res.status(400).json({ success: false, error: "Missing connection parameters" });
  }

  let actualPassword = password;

  // FIXED: Logic to get existing password
  if (useExistingPassword && connectionId) {
    try {
      const existingConnection = await prisma.dbConnection.findUnique({
        where: { id: connectionId },
        select: { dbAccess: true }
      });
      
      if (existingConnection?.dbAccess) {
        const decryptedAccess = JSON.parse(decrypt(existingConnection.dbAccess as string));
        actualPassword = decryptedAccess.password;
        console.log('Retrieved existing password for validation');
      } else {
        return res.status(400).json({ success: false, error: "Could not retrieve existing password" });
      }
    } catch (error) {
      console.error('Error retrieving existing password:', error);
      return res.status(500).json({ success: false, error: "Failed to retrieve existing connection data" });
    }
  }

  if (!actualPassword) {
    return res.status(400).json({ success: false, error: "Password is required" });
  }

  const knex = Knex({
    client: "pg",
    connection: {
      host,
      port: Number(port),
      user,
      password: actualPassword, // FIXED: Use actualPassword
      database,
      ssl: host === "localhost" ? false : { rejectUnauthorized: false },
    },
    pool: { min: 0, max: 1 },
  });

  let isValid = false;
  let errorMessage: string | undefined;

  try {
    await knex.raw("SELECT 1");
    isValid = true;
    console.log('Connection validation successful for:', { host, database, connectionId });
  } catch (error: unknown) {
    isValid = false;
    errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.log('Connection validation failed for:', { host, database, error: errorMessage, connectionId });
  } finally {
    await knex.destroy();
  }

  // FIXED: Persist result ALWAYS if there is connectionId
  // Only persist if persistResult is true
  if (connectionId && persistResult === true) {
    try {
      await prisma.dbConnection.update({
        where: { id: connectionId },
        data: {
          isValid: isValid,
          validationError: errorMessage || null,
          lastIntrospectionAt: new Date(),
        },
      });
      console.log('Persisted validation result for connection:', {
        connectionId,
        isValid,
        error: errorMessage
      });
    } catch (dbError) {
      console.error('Failed to persist validation result:', dbError);
      // Don't fail validation if unable to persist
    }
  }

  return res.status(200).json({ 
    success: isValid,
    error: errorMessage 
  });
}