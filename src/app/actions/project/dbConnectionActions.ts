import { encrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import { 
  ConnectionCreateSchema, 
  type ConnectionCreateData 
} from "@/lib/projects/schemas";

export async function addConnection(data: ConnectionCreateData & { projectId: string }) {
  const validation = ConnectionCreateSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, error: validation.error };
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