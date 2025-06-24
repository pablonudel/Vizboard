import { getOrCreateDbSchema } from "@/lib/db/getOrCreateDbSchema";
// import prisma from "@/lib/db/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const params = req.method === 'POST' ? req.body : req.query;
  const { connectionId } = params;

  console.log('getschema API called with:', { connectionId, method: req.method });

  if (!connectionId) {
    return res.status(400).json({ error: "Missing connectionId" });
  }

  try {
    const schema = await getOrCreateDbSchema(String(connectionId));
    res.status(200).json({ schema });
  } catch (error) {
    console.error("Failed to get database schema:", error);
    return res.status(500).json({ error: "Failed to get database schema" });
  }
}
