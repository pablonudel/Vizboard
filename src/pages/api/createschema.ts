import CreateDbSchema from "@/app/actions/project/createDbSchema";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { projectId, userId } = req.query;

  await new Promise(resolve => setTimeout(resolve, 5000));

  if (typeof projectId !== "string" || typeof userId !== "string") {
    return res.status(400).json({ success: false, error: "Missing or invalid IDs" });
  }

  try {
    const tables = await CreateDbSchema(projectId,userId);
    res.status(200).json({ success: true, tables });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
}