import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { z } from "zod";

const ConnectionSchema = z.object({
  projectId: z.string(),
  title: z.string(),
  host: z.string(),
  port: z.number(),
  database: z.string(),
  user: z.string(),
  password: z.string(),
});

export async function addConnection(data: z.infer<typeof ConnectionSchema>) {
  const parsed = ConnectionSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error };
  }

  try {
    const encryptedAccess = encrypt(
      JSON.stringify({
        host: data.host,
        port: data.port,
        database: data.database,
        user: data.user,
        password: data.password,
      })
    );

    const connection = await prisma.dbConnection.create({
      data: {
        projectId: data.projectId,
        title: data.title,
        dbAccess: encryptedAccess,
        // dbSchema y lastIntrospectionAt pueden quedar null por ahora
      },
    });

    return { success: true, connection };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}