import CreateDbSchema from "@/app/actions/project/createDbSchema";
import { DatabaseSchema } from "@/types/project";
import type { NextApiRequest, NextApiResponse } from "next";

type GetSchemaResponse = {
  tables: DatabaseSchema | null
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GetSchemaResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ tables: null, error: "Method Not Allowed" });
  }

  const { projectId } = req.body; 

  // setTimeout for UI tests
  await new Promise(resolve => setTimeout(resolve, 5000));

  if (typeof projectId !== "string") {
    return res.status(400).json({ tables: null, error: "Missing or invalid projectId in request body." });
  }

  try {
    const tables = await CreateDbSchema(projectId);
    res.status(200).json({ tables });
  } catch (error) {
    console.error("Error in /api/project:", error);
    res.status(500).json({ tables: null, error: "Failed to create/update database schema." });
  }
}