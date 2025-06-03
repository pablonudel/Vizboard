import { decryptDbConfig } from "@/lib/db/decryptDbConfig";
import { withPgConnection } from "@/lib/db/pgConnection";
import prisma from "@/lib/db/prisma";

export async function getUserTableRows(projectId: string, userId: string) {
  // 1. Obtén el proyecto y el campo encriptado
  const project = await prisma.project.findUnique({
    where: { id: projectId, userId }
  });
  if (!project) throw new Error("Project not found");

  // 2. Desencripta y parsea la config
  const dbConfig = decryptDbConfig(project.dbAccess);

  // 3. Usa el helper para ejecutar la consulta
  return withPgConnection(dbConfig, async (client) => {
    const res = await client.query("SELECT * FROM users");
    return res.rows;
  });
}