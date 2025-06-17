import CreateDbSchema from "@/app/actions/project/createDbSchema";
import { decrypt } from "@/lib/crypto/crypto";
import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { connectionId } = req.query;
  if (!connectionId || typeof connectionId !== "string") {
    return res.status(400).json({ error: "Missing connectionId" });
  }
  const connection = await prisma.dbConnection.findUnique({ where: { id: connectionId } });
  if (!connection) return res.status(404).json({ error: "Connection not found" });

  let schema = connection.dbSchema;
  if (!schema) {
    // Introspectar si no hay schema guardado
    const dbAccess = JSON.parse(decrypt(connection.dbAccess));
    schema = await CreateDbSchema(dbAccess);
    await prisma.dbConnection.update({
      where: { id: connectionId },
      data: { dbSchema: schema, lastIntrospectionAt: new Date() },
    });
  }
  res.status(200).json({ schema });
}
